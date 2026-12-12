import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { clockConfig, clockTarget, clockFromView, clockFromInput, timestamp } from '../js/clock-sync.js';
import { AutoSync } from '../js/auto-sync.js';
const ids=['SpzhnPqvn0g','tjjCIln_OW4','ZEbYZy2zl6k'];
const data={status:'archive',clockSync:{dayStart:'2026-02-22T00:00:00+09:00',starts:{[ids[0]]:{startedAt:'2026-02-22T18:10:00+09:00'},[ids[1]]:{startedAt:'2026-02-22T18:15:00+09:00'}}}};
const config=clockConfig(data);
function make(i,state=2,duration=10000){const v={name:String(i),source:{platform:'youtube',id:ids[i]},ready:true,time:100,state,duration,calls:[]};v.player={getCurrentTime:()=>v.time,getDuration:()=>v.duration,getPlayerState:()=>v.state,getPlaybackRate:()=>1,seekTo:s=>{v.calls.push(s);v.time=s;}};return v;}
test('timezone and format',()=>{assert.equal(timestamp('2026-02-22T18:15:00+09:00'),timestamp('2026-02-22T09:15:00Z'));assert.equal(timestamp('2026-02-22T18:15:00'),null);});
test('manual JST target and reverse native seek',()=>{const a=make(0),b=make(1);assert.equal(clockTarget(config,a,clockFromInput(config,19*3600)),3000);assert.equal(clockTarget(config,b,clockFromInput(config,19*3600)),2700);assert.equal(clockTarget(config,a,clockFromView(config,b,2700)),3000);assert.equal(clockTarget(config,b,clockFromView(config,a,3000)),2700);});
test('unknown and before-start are excluded',()=>{assert.equal(clockTarget(config,make(2),clockFromInput(config,19*3600)),'配信開始時刻未確認');assert.equal(clockTarget(config,make(1),clockFromInput(config,18*3600)),'配信開始前');assert.equal(clockTarget(config,make(0),clockFromView(config,make(2),100)),'操作元の配信時刻未確認');});
test('live and unconfigured events unchanged',()=>{assert.equal(clockConfig({...data,status:'live'}),null);assert.equal(clockConfig({status:'archive'}),null);});
test('native offset, buffering, unstarted and no echo',()=>{const a=make(0),b=make(1,3),c=make(2),d=make(1,-1);let now=0;const results=[];const sync=new AutoSync(r=>results.push(r),()=>{},(s,t,n)=>clockTarget(config,t,clockFromView(config,s,n)));const all=[a,b,c,d];sync.setEnabled(true,all);const tick=(n=1)=>{while(n--){now+=500;sync.tick(all,now);}};tick();a.time=3000;tick(3);assert.equal(b.calls.length,0);assert.equal(c.calls.length,0);assert.equal(d.calls.length,0);assert.deepEqual(results[0].waiting,[b]);b.state=2;tick();assert.deepEqual(b.calls,[2700]);tick(10);assert.equal(results.length,1);assert.equal(a.calls.length,0);});
test('duration guard remains effective',()=>{const a=make(0),b=make(1,2,1000);const sync=new AutoSync();assert.equal(sync.request(b,clockTarget(config,b,clockFromView(config,a,3000)),0),'動画の長さ以上');assert.deepEqual(b.calls,[]);});
test('experiment data uses registered IDs only',()=>{const d=JSON.parse(readFileSync(new URL('../data/events/2026-02-22-daitetsusen.json',import.meta.url)));const c=clockConfig(d);const videos=new Set(d.teams.flatMap(t=>t.members).map(m=>m.url.split('v=')[1]));assert.ok(c.starts.size>=2);for(const id of c.starts.keys())assert.ok(videos.has(id));});

test('duration plus end only resolves a start',()=>{
 const d=structuredClone(data);d.clockSync.starts[ids[1]]={endedAt:'2026-02-22T20:45:00+09:00',durationSeconds:9000};
 const c=clockConfig(d);assert.equal(clockTarget(c,make(1),clockFromInput(c,19*3600)),2700);assert.equal(c.timings.get(ids[1]).method,'end-duration');
});
test('manual video zero overrides a conflicting record',()=>{
 const d=structuredClone(data);d.clockSync.starts[ids[1]]={startedAt:'2026-02-22T18:15:00+09:00',endedAt:'2026-02-22T20:45:00+09:00',durationSeconds:8400,videoZeroAt:'2026-02-22T18:25:00+09:00'};
 const c=clockConfig(d);assert.equal(clockTarget(c,make(1),clockFromInput(c,19*3600)),2100);assert.equal(c.timings.get(ids[1]).method,'manual');assert.equal(c.timings.get(ids[1]).inconsistent,true);
});
test('conflicting values excluded, without fallback to elapsed time',()=>{
 const d=structuredClone(data);d.clockSync.starts[ids[2]]={startedAt:'2026-02-22T18:15:00+09:00',endedAt:'2026-02-22T20:45:00+09:00',durationSeconds:8400};
 const c=clockConfig(d);assert.equal(clockTarget(c,make(2),clockFromInput(c,19*3600)),'時刻記録に不整合');
});
test('minute rounding allowed; duration or publish date alone insufficient',()=>{
 const d=structuredClone(data);d.clockSync.starts[ids[1]]={startedAt:'2026-02-22T18:15:00+09:00',endedAt:'2026-02-22T20:45:00+09:00',durationSeconds:8970,precision:'minute'};d.clockSync.starts[ids[2]]={publishedAt:'2026-02-22T20:45:00+09:00',durationSeconds:9000};
 const c=clockConfig(d);assert.equal(c.timings.get(ids[1]).method,'start');assert.equal(c.timings.get(ids[2]).method,'unknown');
});
test('invalid dates and nonpositive lengths are rejected',()=>{
 assert.equal(timestamp('2026-02-30T18:15:00+09:00'),null);assert.equal(timestamp('2026-02-22T24:00:00+09:00'),null);
 const d=structuredClone(data);d.clockSync.starts[ids[2]]={endedAt:'2026-02-22T20:45:00+09:00',durationSeconds:-1};assert.equal(clockConfig(d).timings.get(ids[2]).method,'unknown');
});
test('cross-midnight reverse calculation',()=>{
 const d=structuredClone(data);d.clockSync.starts[ids[1]]={endedAt:'2026-02-23T00:45:00+09:00',durationSeconds:7200};const c=clockConfig(d);assert.equal(clockTarget(c,make(1),clockFromInput(c,24*3600)),4500);
});
