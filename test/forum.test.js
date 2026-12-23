import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildForumNotification } from '../integrations/bildirim.js';

const row = (id, payload, code = 'CENG301') => ({
  external_id: `forum:${id}`,
  code,
  payload_json: JSON.stringify({ forum_type: 'news', subject: `Başlık ${id}`, message: 'Mesaj metni', author: 'Hoca', ...payload }),
});

test('forum bildirimi ilk çalıştırmada mevcut başlıkları sessizce görüldü sayar', () => {
  const result = buildForumNotification([row(1), row(2)], undefined);
  assert.equal(result.firstRun, true);
  assert.equal(result.fresh.length, 0);
  assert.equal(result.title, null);
  assert.deepEqual(result.nextSeen.sort(), ['forum:1', 'forum:2']);
});

test('forum bildirimi yalnızca yeni başlıkları tek mesaj ayrıntısıyla gösterir', () => {
  const result = buildForumNotification([row(3, { message: 'Quiz <b>yarın</b>\n10:15' }), row(1)], ['forum:1']);
  assert.equal(result.fresh.length, 1);
  assert.equal(result.title, 'Kürsü · 1 yeni duyuru');
  assert.match(result.body, /^CENG301 · Başlık 3 — Hoca\n/);
  assert.ok(result.nextSeen.includes('forum:3') && result.nextSeen.includes('forum:1'));
});

test('forum bildirimi çoklu başlıkta listeyi kısaltır ve genel forumu ayırır', () => {
  const rows = Array.from({ length: 7 }, (_, i) => row(10 + i, { forum_type: i ? 'news' : 'general' }));
  const result = buildForumNotification(rows, []);
  assert.equal(result.title, 'Kürsü · 7 yeni forum mesajı');
  assert.equal(result.body.split('\n').length, 6);
  assert.match(result.body, /… ve 2 başlık daha$/);
});
