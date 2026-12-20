import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import {validateStudyData, store as realStore} from '../src/store/db.js';
import {idb, referencedImages, SNAPSHOT_INTERVAL, snapshotDue} from '../src/store/idb.js';
import {mergeStudy, workspaceKey, studyChanges} from '../src/store/merge.js';
import {DEMO_DATA, PERSONAL_EMPTY_DATA} from '../src/store/seed.js';

validateStudyData(DEMO_DATA);
validateStudyData(PERSONAL_EMPTY_DATA);
assert.throws(() => validateStudyData({subjects:[null]}));
const source = readFileSync(new URL('../src/store/supabase.js', import.meta.url), 'utf8')
  .replace(/^import .*$/gm, '').replaceAll('export function ', 'function ');

async function reportedDevice(navigator, window = {}, hidden = false, legacy = false) {
  const calls = [];
  const check = runInNewContext(source + '\ncheckStudyDevice', {
    navigator, window, document:{hidden}, localStorage:{getItem:()=> 'key',setItem(){}},
    Blob, AbortSignal, setTimeout,
    fetch:async (_, options) => {
      calls.push(JSON.parse(options.body));
      if (legacy && calls.length === 1) return Response.json({code:'PGRST202'}, {status:404});
      return Response.json('ok');
    }
  });
  await check({access_token:'test'});
  return calls;
}
const iphone = {userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS)', standalone:true};
const landscape = {screen:{width:852,height:393},devicePixelRatio:3};
const [ios] = await reportedDevice(iphone,landscape);
assert.equal(ios.launch_mode,'PWA');
assert.equal(ios.phone_model,'≈ iPhone 14 Pro / 15 / 15 Pro / 16');
assert.equal((await reportedDevice(iphone,{screen:{width:100,height:200}}))[0].phone_model,null);
const android = {userAgent:'Android 10; K',userAgentData:{getHighEntropyValues:async()=>({model:'Pixel 9'})}};
assert.deepEqual(await reportedDevice(android),[{device_key:'key',launch_mode:'Браузер',phone_model:'Pixel 9'}]);
assert.equal((await reportedDevice(android,{matchMedia:()=>({matches:true})}))[0].launch_mode,'PWA');
android.userAgentData.getHighEntropyValues = async()=>{ throw Error('unavailable'); };
assert.equal((await reportedDevice(android))[0].phone_model,null);
assert.equal((await reportedDevice({userAgent:'(Linux; Android 11; SM-G991B Build/RP1)'}))[0].phone_model,'SM-G991B');
assert.deepEqual(await reportedDevice(iphone,landscape,true),[{device_key:'key'}]);
assert.deepEqual((await reportedDevice(iphone,landscape,false,true))[1],{device_key:'key'});

let row, version = 0, race = false, uploads = 0, patch;
const files = new Map();
async function fetch(url, {method, body, headers}) {
  assert.equal(headers.Authorization, 'Bearer test');
  if (url.endsWith('/rpc/focus_claim_device')) return Response.json('ok');
  if (url.includes('/storage/')) {
    if (body) { files.set(url.split('/').pop(),body); uploads++; return Response.json({}); }
    return new Response(files.get(url.split('/').pop()));
  }
  if (url.endsWith('study_patch')) {
    patch = JSON.parse(body);
    if (race) {
      row.revision = String(++version);
      row.payload.workspace.profile.goal = 'concurrent';
      race = false;
    }
    if (row.revision !== patch.expected) return Response.json(null);
    for (const edit of patch.changes) {
      const field = edit.path.pop();
      const obj = edit.path.reduce((x,k)=>x[k],row.payload);
      if ('value' in edit) obj[field] = edit.value;
      else delete obj[field];
    }
    row.revision = String(++version);
    return Response.json(row.revision);
  }
  if (method === 'POST' && row) return Response.json({}, {status:409});
  if (method === 'PATCH' && !url.includes('revision=eq.' + row.revision)) return Response.json([]);
  if (body) row = {...JSON.parse(body),revision:String(++version)};
  return Response.json(row ? [row] : []);
}
function device(meta = {}) {
  const images = new Map();
  const store = {mode:'personal',workspace:structuredClone(PERSONAL_EMPTY_DATA),editing:()=>false,
    get state(){return this.workspace.activeExam==='oge'?this.workspace.oge:this.workspace;},
    scrolling:()=>false, reads:0, restores:0, reports:0,
    onStatus:()=>{store.reports++;},
    getImage:async id => images.get(id), images,
    restoreCloudBackup: async copy => {
      store.restores++;
      for (const [k,v] of Object.entries(copy.media)) images.set(k,v);
      store.workspace = copy.workspace;
    },
    refreshTab:()=>{store.stale=true;}};
  const context = {
    store, fetch, AbortSignal, Blob, crypto, structuredClone, showToast(){}, PERSONAL_EMPTY_DATA,
    localStorage:{getItem:()=>null,setItem(){}},
    mergeStudy, workspaceKey, studyChanges, referencedImages,validateStudyData,
    idb:{versions:new Map(),current:async()=>!store.outdated,
      getMeta:async()=>{store.reads++;return meta.base;},setMeta:async(_,x)=>{meta.base=x;}},
    navigator:{onLine:true},window:{},document:{querySelector:()=>null,getElementById:()=>({})},
    setTimeout(){},clearTimeout(){}
  };
  return runInNewContext(source + `
    localStore = store;
    cloudSession = {user:{id:'a'},access_token:'test',expires_at:9999999999};
    ({store, sync:runCloud, versions:idb.versions, conflict:()=>!!cloudConflict, navigator,status:()=>cloudStatus})`, context);
}
const shared = {};
const a = device(shared), b = device(), tab = device(shared);
a.store.state.profile.goal = 'math';
a.store.state.notesByTopic.x = {blocks:[{mediaId:'one'}]};
a.store.images.set('one',new Blob(['sample'],{type:'image/jpeg'}));
await a.sync();
assert.equal(version,1,a.status());
await b.sync();
assert.equal(b.store.state.profile.goal,'math',b.status());
assert.equal(await b.store.images.get('one').text(),'sample');
tab.store.outdated = true;
await tab.sync();
assert.ok(tab.store.stale);
assert.equal(version,1);
b.navigator.onLine=false;
b.store.state.profile.goal='history';
await b.sync();
assert.equal(version,1);
b.navigator.onLine=true;
await b.sync();
assert.equal(uploads,1);
assert.ok(JSON.stringify(patch).length<500);
await a.sync();
assert.equal(a.store.state.profile.goal,'history');
a.store.state.schedule[1].push({id:'monday'});
b.store.state.profile.goal='A';
await a.sync();
await b.sync();
assert.equal(row.payload.workspace.schedule[1][0].id,'monday');
assert.equal(row.payload.workspace.profile.goal,'A',b.status());
await a.sync();
a.store.state.profile.goal='X';
b.store.state.profile.goal='Y';
await a.sync();
await b.sync();
assert.ok(b.conflict());
await b.sync('pull');
assert.equal(b.store.state.profile.goal,'X');
b.store.state.profile.goal='local';
race=true;
await b.sync();
await b.sync();
assert.ok(b.conflict());
assert.equal(row.payload.workspace.profile.goal,'concurrent');
await b.sync('push');
assert.equal(row.payload.workspace.profile.goal,'local');
a.store.mode='demo';
await a.sync();
assert.equal(a.store.state.profile.goal,'X');
assert.equal(uploads,1);
realStore.state=structuredClone(PERSONAL_EMPTY_DATA);
realStore.mode='personal';
realStore.save(true);
idb.saveWorkspace=async()=>{throw new DOMException('stale','VersionError');};
assert.equal(await realStore.setAppMode('demo'),false);
assert.equal(realStore.mode,'personal');
assert.ok(realStore.saveFailed && realStore.dirty);
assert.equal(realStore.lastSavedAt,null);
assert.deepEqual(JSON.parse(await realStore.exportFullBackupJson()).workspace,realStore.state);
console.log('PASS: offline, stale tab, merge, conflicts, race, demo, upload reuse, failed save and export');

const original = {updatedAt:'2026-01-01',blocks:[{id:'one',html:'A'},{id:'two',html:'B'}]};
const left = structuredClone(original);
const right = structuredClone(original);
left.blocks[0].html = 'left';
left.updatedAt = '2026-01-02';
right.blocks[1].html = 'right';
right.updatedAt = '2026-01-03';
const combined = mergeStudy(original,left,right);
assert.deepEqual(combined.blocks.map(item=>item.html), ['left','right']);
assert.equal(combined.updatedAt,right.updatedAt);
right.blocks.shift();
assert.throws(()=>mergeStudy(original,left,right));
const old = device();
row.payload = {mode:'personal',backupFormat:'focus-study-idb-v2', workspace:structuredClone(PERSONAL_EMPTY_DATA),media:{}};
row.payload.workspace.profile.goal = 'legacy';
await old.sync();
assert.equal(old.store.state.profile.goal,'legacy');
await old.sync();
assert.equal(row.payload.backupFormat,'focus-study-v3');
console.log('PASS: independent blocks, deletion conflict and legacy migration');

const start = Date.UTC(2026, 11, 17);
const latest = {revision:'old',createdAt:new Date(start).toISOString()};
assert.equal(SNAPSHOT_INTERVAL, 180000);
assert.equal(snapshotDue(latest,'new',start + 179999),false);
assert.equal(snapshotDue(latest,'new',start + 180000),true);
assert.equal(snapshotDue(latest,'old',start + 360000),false);
const preferences = new Map();
globalThis.localStorage = {setItem:(k,v)=>preferences.set(k,v)};
const change = realStore.change;
realStore.setSyncStrip(false);
assert.equal(realStore.showSyncStrip,false);
assert.equal(preferences.get('focus.showSyncStrip'),'false');
realStore.setSyncStrip(true);
assert.equal(realStore.change,change);
console.log('PASS: three-minute interval, unchanged revision and local status preference');

const mobile = device();
mobile.versions.set('personal','local1');
await mobile.sync();
const {reads, reports, restores} = mobile.store;
assert.equal(restores,1);
for (let i=0;i<5;i++) await mobile.sync();
assert.equal(mobile.store.reads,reads);
assert.equal(mobile.store.reports,reports);
row.revision = String(++version);
await mobile.sync();
assert.equal(mobile.store.restores,restores);
row.payload.workspace.profile.goal = 'remote';
row.revision = String(++version);
mobile.store.scrolling = () => true;
await mobile.sync();
assert.equal(mobile.store.restores,restores);
mobile.store.scrolling = () => false;
await mobile.sync();
assert.equal(mobile.store.restores,restores+1);
assert.equal(mobile.store.state.profile.goal,'remote');
mobile.store.state.profile.goal='edited';
mobile.versions.set('personal','local2');
await mobile.sync();
assert.equal(row.payload.workspace.profile.goal,'edited');
console.log('PASS: idle polls, identical revisions, deferred mobile refresh and subsequent edits');

mobile.store.workspace.oge=realStore.createOgeWorkspace(PERSONAL_EMPTY_DATA.subjects);
mobile.store.workspace.activeExam='oge';
mobile.store.state.profile.dailyGoalMinutes=45;
mobile.versions.set('personal','local3');
await mobile.sync();
const other=device();
await other.sync();
assert.equal(other.store.state.profile.examLabel,'ОГЭ');
assert.equal(other.store.state.profile.dailyGoalMinutes,45);
assert.equal(other.store.workspace.profile.goal,'edited');
console.log('PASS: sync keeps both exams and the active choice');
