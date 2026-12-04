import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyCommand } from '../src/router.js';
import { clampForLens } from '../src/llm.js';

test('classifies supported command intents in Portuguese and English', () => {
  assert.equal(classifyCommand('Qual é minha agenda hoje?'), 'agenda');
  assert.equal(classifyCommand('Show the CRM pipeline'), 'leads');
  assert.equal(classifyCommand('resumo do email'), 'email');
  assert.equal(classifyCommand('manda mensagem no WhatsApp'), 'whatsapp');
  assert.equal(classifyCommand('What is photosynthesis?'), 'ask');
  assert.equal(classifyCommand('  '), 'empty');
});

test('clamps model output for the lens', () => {
  assert.equal(clampForLens('  hello   world  '), 'hello world');
  assert.equal(clampForLens('123456789', 6), '12345…');
});
