import assert from 'node:assert/strict';
import test from 'node:test';
import { transcribePcm, wrapPcm16Wav } from '../src/stt.js';

test('wraps 16 kHz mono PCM in a valid WAV container', () => {
  const pcm = Buffer.from([0x01, 0x02, 0x03, 0x04]);
  const wav = wrapPcm16Wav(pcm);

  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.equal(wav.toString('ascii', 8, 12), 'WAVE');
  assert.equal(wav.readUInt16LE(20), 1);
  assert.equal(wav.readUInt16LE(22), 1);
  assert.equal(wav.readUInt32LE(24), 16_000);
  assert.equal(wav.readUInt16LE(34), 16);
  assert.equal(wav.toString('ascii', 36, 40), 'data');
  assert.equal(wav.readUInt32LE(40), pcm.length);
  assert.deepEqual(wav.subarray(44), pcm);
});

test('raw mode preserves the existing JSON endpoint contract', async () => {
  let request;
  const fetchFn = async (url, options) => {
    request = { url, options };
    return new Response(JSON.stringify({ text: '  hello  ' }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  };

  const text = await transcribePcm(Buffer.from([0, 1]), {
    url: 'http://localhost:9100/transcribe',
    apiKey: 'local-secret',
    fetchFn,
  });

  assert.equal(text, 'hello');
  assert.equal(request.url, 'http://localhost:9100/transcribe');
  assert.equal(request.options.headers['content-type'], 'application/octet-stream');
  assert.equal(request.options.headers.authorization, 'Bearer local-secret');
  assert.deepEqual(request.options.body, Buffer.from([0, 1]));
});

test('openai mode sends a WAV file to a compatible local endpoint', async () => {
  let request;
  const fetchFn = async (url, options) => {
    request = { url, options };
    return new Response(JSON.stringify({ text: 'bom dia' }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  };

  const text = await transcribePcm(Buffer.from([0, 0, 1, 0]), {
    url: 'http://localhost:8000/v1/audio/transcriptions',
    mode: 'openai',
    model: 'small',
    language: 'pt',
    fetchFn,
  });

  assert.equal(text, 'bom dia');
  assert.equal(request.options.headers.authorization, undefined);
  assert.equal(request.options.body.get('model'), 'small');
  assert.equal(request.options.body.get('language'), 'pt');
  assert.equal(request.options.body.get('response_format'), 'json');
  const file = request.options.body.get('file');
  assert.equal(file.name, 'even-g2.wav');
  assert.equal(file.type, 'audio/wav');
  const wav = Buffer.from(await file.arrayBuffer());
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF');
  assert.deepEqual(wav.subarray(44), Buffer.from([0, 0, 1, 0]));
});

test('whisper-cpp mode uses the official server multipart contract', async () => {
  let form;
  const fetchFn = async (_url, options) => {
    form = options.body;
    return new Response('{"text":"local"}', {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  };

  assert.equal(await transcribePcm(Buffer.from([0, 0]), {
    url: 'http://localhost:8080/inference',
    mode: 'whisper-cpp',
    fetchFn,
  }), 'local');
  assert.equal(form.get('response_format'), 'json');
  assert.equal(form.get('model'), null);
  assert.equal(form.get('language'), null);
  assert.equal(form.get('file').name, 'even-g2.wav');
});

test('rejects empty, malformed, or unsupported audio requests', async () => {
  await assert.rejects(() => transcribePcm(Buffer.alloc(0), { url: 'http://localhost' }), /empty/);
  assert.throws(() => wrapPcm16Wav(Buffer.from([0])), /even number of bytes/);
  await assert.rejects(
    () => transcribePcm(Buffer.from([0, 0]), { url: 'http://localhost', mode: 'unknown' }),
    /unsupported WHISPER_MODE/,
  );
});
