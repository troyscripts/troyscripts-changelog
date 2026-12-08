import test from 'node:test';
import assert from 'node:assert/strict';
import {webhookTargets,sendToAll} from '../scripts/notify_discord.mjs';

const A='https://discord.com/api/webhooks/111/aaa';
const B='https://discord.com/api/webhooks/222/bbb';

test('Alleen de eerste webhook ingesteld geeft één doel',()=>assert.deepEqual(webhookTargets({DISCORD_UPDATES_WEBHOOK:A}),[A]));
test('Tweede webhook wordt meegenomen',()=>assert.deepEqual(webhookTargets({DISCORD_UPDATES_WEBHOOK:A,DISCORD_UPDATES_WEBHOOK_2:B}),[A,B]));
test('Lege of ontbrekende webhooks worden genegeerd',()=>assert.deepEqual(webhookTargets({DISCORD_UPDATES_WEBHOOK:'',DISCORD_UPDATES_WEBHOOK_2:'  '}),[]));

test('Bericht gaat naar beide webhooks',async()=>{
  const calls=[];
  await sendToAll([A,B],{},{fetcher:async url=>{calls.push(url);return {status:204,text:async()=>''}}});
  assert.deepEqual(calls,[A,B]);
});

test('Fout bij de eerste webhook houdt de tweede niet tegen',async()=>{
  const calls=[];
  await assert.rejects(()=>sendToAll([A,B],{},{fetcher:async url=>{calls.push(url);return url===A?{status:404,text:async()=>'{"message":"Unknown Webhook"}'}:{status:204,text:async()=>''}}}),/webhook 1: .*HTTP 404/);
  assert.deepEqual(calls,[A,B]);
});
