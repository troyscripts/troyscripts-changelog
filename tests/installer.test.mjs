import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const catalog=JSON.parse(readFileSync(new URL('../data/catalog.json',import.meta.url)));
const manuals=JSON.parse(readFileSync(new URL('../data/manuals.json',import.meta.url)));
const items=JSON.parse(readFileSync(new URL('../data/items.json',import.meta.url)));
test('Alle TroyScripts-projecten hebben een installatie- en updatehandleiding',()=>{
 for(const script of catalog){assert.ok(manuals[script.id],script.id);assert.ok(manuals[script.id].install.length);assert.ok(manuals[script.id].update.length);assert.ok(manuals[script.id].verify.length);}
});
test('ts_bridge is afhankelijkheid bij bridge-scripts',()=>{
 for(const id of ['ts_nlplates','ts_flatbed','ts_keycard','ts_repairpoints','ts_hostage','ts_antipunch','ts_nohelmet','ts_parkeerapp'])assert.ok(manuals[id].needs.includes('ts_bridge'));
});
test('Discord-bot is geen FiveM-resource',()=>assert.equal(manuals.tgc_bot.type,'bot'));
test('Keycarditems en kentekenbewijs uit bronmateriaal aanwezig',()=>{
 assert.equal(items.ts_keycard.items.length,14);
 assert.ok(items.ts_keycard.code.includes('politie_sleutelkaart'));
 assert.ok(items.ts_nlplates.code.includes('kentekenbewijs'));
});

test('Kentekenmigratie is een tool en komt nooit in server.cfg',()=>{
  assert.equal(manuals.ts_nlplates_migrate.type,'tool');
  const src=readFileSync(new URL('../assets/installer.js',import.meta.url),'utf8');
  assert.match(src,/manual\(id\)\?\.type !== 'tool'/);
  assert.match(src,/filter\(s=>manual\(s\.id\)\?\.type!=='tool'\)/);
});

test('Telefoonkeuze toont telefoonstappen en zet sky_phone in de startvolgorde',()=>{
  const en=JSON.parse(readFileSync(new URL('../data/en.json',import.meta.url)));
  assert.ok(manuals.ts_tablet.phone.length);
  assert.equal(manuals.ts_tablet.phone.length,en.manuals.ts_tablet.phone.length);
  assert.ok(manuals.ts_tablet.phone.some(step=>step.includes('fxmanifest.lua')));
  const src=readFileSync(new URL('../assets/installer.js',import.meta.url),'utf8');
  assert.match(src,/data-phone/);
  assert.match(src,/state\.phone && m\.phone\?\.length\) providerSet\.add\('sky_phone'\)/);
});

test('css- en js-links krijgen een versienummer tegen oude browsercache',async()=>{
  const {assetVersion,assetUrl}=await import('../scripts/core.mjs');
  const {fileURLToPath}=await import('node:url');
  const v=assetVersion(fileURLToPath(new URL('..',import.meta.url)));
  assert.match(v,/^[0-9a-f]{10}$/);
  assert.equal(assetUrl('https://example.test/site/','assets/app.js',v),'https://example.test/site/assets/app.js?v='+v);
  for(const file of ['build.mjs','build_en.mjs']){
    const src=readFileSync(new URL('../scripts/'+file,import.meta.url),'utf8');
    assert.doesNotMatch(src,/absolute\((site|nlHome),'assets\//,file);
  }
});
