import test from 'node:test';
import assert from 'node:assert/strict';
import {buildAnnouncement} from '../scripts/announce_release.mjs';

const site = 'https://example.test/';
const catalog = [
  { id: 'ts_new', name: 'Nieuw', icon: '📋', category: 'Gameplay', initialVersion: '1.0.0', description: 'x' },
  { id: 'ts_old', name: 'Oud', icon: '🧩', category: 'Gameplay', initialVersion: '1.0.0', description: 'y' },
];
const rel = (script, version, status = 'published') => ({ script, version, date: '2026-11-28', status, highlights: ['Punt'], changes: ['c'], files: [], instructions: [], sourceNote: 's' });
const releases = [rel('ts_new', '1.0.0'), rel('ts_old', '1.0.1'), rel('ts_old', '1.0.0'), rel('ts_old', '1.0.2', 'draft')];

test('Handmatige aankondiging: eerste release heet nieuw script', () => {
  const p = buildAnnouncement('ts_new', '1.0.0', catalog, releases, site);
  assert.match(p.embeds[0].title, /Nieuw script: Nieuw v1\.0\.0/);
  assert.deepEqual(p.allowed_mentions, { parse: [] });
});
test('Handmatige aankondiging: latere release heet update', () => {
  assert.match(buildAnnouncement('ts_old', '1.0.1', catalog, releases, site).embeds[0].title, /Nieuwe update: Oud v1\.0\.1/);
});
test('Handmatige aankondiging weigert draft, onbekend en ongeldige invoer', () => {
  assert.throws(() => buildAnnouncement('ts_old', '1.0.2', catalog, releases, site), /nog niet gepubliceerd/);
  assert.throws(() => buildAnnouncement('ts_old', '9.9.9', catalog, releases, site), /bestaat niet/);
  assert.throws(() => buildAnnouncement('ts_x', '1.0.0', catalog, releases, site), /catalogus/);
  assert.throws(() => buildAnnouncement('ts_old"; rm', '1.0.0', catalog, releases, site), /Ongeldig script/);
  assert.throws(() => buildAnnouncement('ts_old', 'latest', catalog, releases, site), /Ongeldige versie/);
});
