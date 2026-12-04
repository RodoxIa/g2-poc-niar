// Speech-to-text adapters for raw 16-bit PCM from the Even G2 microphone.
//
// `raw` preserves the original bridge contract: forward PCM bytes to a custom
// endpoint that returns `{ "text": "..." }`.
// `openai` wraps PCM in a WAV container and calls an OpenAI-compatible local
// Whisper endpoint using multipart/form-data. `whisper-cpp` uses the smaller
// multipart contract exposed by the official whisper.cpp HTTP server.

function normalizePcm(pcm) {
  if (Buffer.isBuffer(pcm)) return pcm;
  if (pcm instanceof Uint8Array) return Buffer.from(pcm.buffer, pcm.byteOffset, pcm.byteLength);
  throw new TypeError('PCM audio must be a Buffer or Uint8Array');
}

export function wrapPcm16Wav(pcm, { sampleRate = 16_000, channels = 1 } = {}) {
  const audio = normalizePcm(pcm);
  if (!audio.length) throw new Error('PCM audio is empty');
  if (audio.length % 2 !== 0) throw new Error('16-bit PCM audio must contain an even number of bytes');
  if (!Number.isInteger(sampleRate) || sampleRate <= 0) throw new Error('sampleRate must be a positive integer');
  if (!Number.isInteger(channels) || channels <= 0) throw new Error('channels must be a positive integer');

  const bitsPerSample = 16;
  const blockAlign = channels * (bitsPerSample / 8);
  const byteRate = sampleRate * blockAlign;
  const wav = Buffer.allocUnsafe(44 + audio.length);

  wav.write('RIFF', 0, 'ascii');
  wav.writeUInt32LE(36 + audio.length, 4);
  wav.write('WAVE', 8, 'ascii');
  wav.write('fmt ', 12, 'ascii');
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20); // PCM
  wav.writeUInt16LE(channels, 22);
  wav.writeUInt32LE(sampleRate, 24);
  wav.writeUInt32LE(byteRate, 28);
  wav.writeUInt16LE(blockAlign, 32);
  wav.writeUInt16LE(bitsPerSample, 34);
  wav.write('data', 36, 'ascii');
  wav.writeUInt32LE(audio.length, 40);
  audio.copy(wav, 44);
  return wav;
}

function authorizationHeaders(apiKey) {
  return apiKey ? { authorization: `Bearer ${apiKey}` } : {};
}

export async function transcribePcm(pcm, {
  url,
  mode = 'raw',
  model = 'whisper-1',
  language,
  apiKey,
  sampleRate = 16_000,
  fetchFn = fetch,
} = {}) {
  if (!url) throw new Error('WHISPER_URL is required');
  const audio = normalizePcm(pcm);
  if (!audio.length) throw new Error('PCM audio is empty');

  let response;
  if (mode === 'raw') {
    response = await fetchFn(url, {
      method: 'POST',
      headers: { 'content-type': 'application/octet-stream', ...authorizationHeaders(apiKey) },
      body: audio,
    });
  } else if (mode === 'openai' || mode === 'whisper-cpp') {
    const form = new FormData();
    const wav = wrapPcm16Wav(audio, { sampleRate });
    form.set('file', new Blob([wav], { type: 'audio/wav' }), 'even-g2.wav');
    if (mode === 'openai') {
      form.set('model', model);
      if (language) form.set('language', language);
    }
    form.set('response_format', 'json');
    response = await fetchFn(url, {
      method: 'POST',
      headers: authorizationHeaders(apiKey),
      body: form,
    });
  } else {
    throw new Error(`unsupported WHISPER_MODE: ${mode}`);
  }

  if (!response.ok) throw new Error(`Whisper endpoint returned HTTP ${response.status}`);
  const data = await response.json();
  return typeof data?.text === 'string' ? data.text.trim() : '';
}
