import { test } from 'node:test';
import assert from 'node:assert/strict';
import { messageHref, callHref, channelFor, isExternalHref } from '../../src/lib/contact.ts';
import { buildRequestMessage, cleanInput } from '../../src/lib/message.ts';

const sms = { phone: '+18765550100', whatsapp: null };
const wa = { phone: '+18765550100', whatsapp: '+18765550199' };

test('message links use WhatsApp only when a WhatsApp number is set', () => {
  assert.equal(channelFor(sms), 'sms');
  assert.equal(channelFor(wa), 'whatsapp');
  assert.equal(messageHref(sms, 'hi'), 'sms:+18765550100?body=hi');
  assert.equal(messageHref(wa, 'hi'), 'https://wa.me/18765550199?text=hi');
});

test('message text is fully encoded, so it cannot break out of the link', () => {
  // Markup that would close the link if it were not encoded.
  const text = 'Leak & flood? #3 "now"\nName: "></a><b>x</b> 😀';
  const href = messageHref(wa, text);
  assert.equal(decodeURIComponent(href.split('?text=')[1]), text);
  assert.doesNotMatch(href.split('?text=')[1], /[\s&#<>"]/);
});

test('call links and external detection', () => {
  assert.equal(callHref(sms), 'tel:+18765550100');
  assert.equal(isExternalHref('https://wa.me/1'), true);
  assert.equal(isExternalHref('sms:+1'), false);
});

test('visitor input is trimmed, collapsed and length-limited', () => {
  assert.equal(cleanInput('  Half   Way\nTree  ', 80), 'Half Way Tree');
  assert.equal(cleanInput('x'.repeat(200), 80).length, 80);
  assert.equal(cleanInput('   ', 80), '');
  // Cutting inside an emoji used to leave half a surrogate pair, which made encodeURIComponent throw.
  const cut = cleanInput(`${'x'.repeat(79)}🚰🚰`, 80);
  assert.equal(cut, `${'x'.repeat(79)}🚰`);
  assert.doesNotThrow(() => encodeURIComponent(cut));
});

test('the request message lists every answer', () => {
  const text = buildRequestMessage(['For {name}', 'Name: {customer}', 'Problem: {problem}', 'Where: {location} ({urgency})'], { name: 'Biz' }, {
    customer: 'Ann',
    problem: 'Leak',
    location: 'Mona',
    urgency: 'Today',
  });
  assert.equal(text, 'For Biz\nName: Ann\nProblem: Leak\nWhere: Mona (Today)');
});
