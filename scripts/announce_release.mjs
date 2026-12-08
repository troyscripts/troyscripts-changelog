#!/usr/bin/env node
/** Handmatig een gepubliceerde release aankondigen in Discord (Actions > Release aankondigen in Discord).
 *  Zelfde bericht als de automatische melding; voor bijvoorbeeld een nieuw script, dat automatisch niet wordt aangekondigd.
 *  Gebruik: node scripts/announce_release.mjs <script> <versie> [--dry-run] */
import {readFileSync} from 'node:fs';
import {validateData,siteConfig} from './core.mjs';
import {createPayload,sendToAll,webhookTargets} from './notify_discord.mjs';

export function buildAnnouncement(scriptId,version,catalog,releases,site){
  if(!/^[a-z][a-z0-9_]+$/.test(scriptId||''))throw new Error(`Ongeldig script: ${scriptId}`);
  if(!/^\d+\.\d+\.\d+$/.test(version||''))throw new Error(`Ongeldige versie: ${version} (verwacht bijvoorbeeld 1.0.0)`);
  const script=catalog.find(s=>s.id===scriptId);
  if(!script)throw new Error(`Script ${scriptId} staat niet in de catalogus.`);
  const release=releases.find(r=>r.script===scriptId&&r.version===version);
  if(!release)throw new Error(`Release ${scriptId} v${version} bestaat niet.`);
  if(release.status!=='published')throw new Error(`Release ${scriptId} v${version} is nog niet gepubliceerd (status: ${release.status}).`);
  const payload=createPayload(script,release,catalog,releases,site);
  // Eerste gepubliceerde release van dit script: aankondigen als nieuw script.
  const first=!releases.some(r=>r.script===scriptId&&r.status==='published'&&r.version!==version);
  if(first)payload.embeds[0].title=`${script.icon} Nieuw script: ${script.name} v${release.version}`;
  return payload;
}

export async function main(args=process.argv.slice(2),env=process.env){
  const dryRun=args.includes('--dry-run');
  const [scriptId,version]=args.filter(a=>!a.startsWith('--'));
  const catalog=JSON.parse(readFileSync(new URL('../data/catalog.json',import.meta.url),'utf8'));
  const releases=JSON.parse(readFileSync(new URL('../data/releases.json',import.meta.url),'utf8'));
  validateData(catalog,releases);
  const payload=buildAnnouncement(scriptId,version,catalog,releases,siteConfig(env));
  if(dryRun){console.log(JSON.stringify(payload,null,2));return;}
  const webhooks=webhookTargets(env);
  if(!webhooks.length)throw new Error('DISCORD_UPDATES_WEBHOOK is niet ingesteld.');
  await sendToAll(webhooks,payload);
  console.log(`Discord gemeld: ${scriptId} v${version}`);
}
if(process.argv[1]&&new URL(`file://${process.argv[1]}`).href===import.meta.url){main().catch(error=>{console.error(error.message||error);process.exitCode=1;});}
