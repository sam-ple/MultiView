// Run: node --experimental-default-type=module --test tests/auto-sync.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { AutoSync, autoSyncAvailable } from '../js/auto-sync.js';
import { manualSeekAvailable } from '../js/seek.js';
import { parseSource } from '../js/players/source.js';
import { readFileSync } from 'node:fs';
import { createTwitchPlayer } from '../js/players/twitch.js';
function view(name, options = {}) {
  const v = { name, source: {platform:'youtube',kind:'video'}, ready:true, time:100, duration:10000, state:2, rate:1, calls:[], ...options };
  v.player = {getCurrentTime:()=>v.time, getDuration:()=>v.duration, getPlayerState:()=>v.state, getPlaybackRate:()=>v.rate, seekTo:seconds=>{v.calls.push(seconds);if(!v.delay)v.time=seconds;v.onSeek?.();}};
  return v;
}
function setup(...views) {
  const results=[],deferred=[];const sync=new AutoSync(r=>results.push(r),r=>deferred.push(r));
  sync.setEnabled(true,views);
  let now=0;
  const tick=(steps=1)=>{for(let i=0;i<steps;i++){now+=500;sync.tick(views,now);}};
  tick();
  return {sync,results,deferred,tick,now:()=>now};
}
test('archive only',()=>{for(const status of ['live','upcoming','test','',undefined])assert.equal(autoSyncAvailable(status),false);assert.equal(autoSyncAvailable('archive'),true);});
test('any view can seek, pause and play state unaffected, no echo',()=>{
  const a=view('a'),b=view('b',{state:1}),c=view('c');const {tick,results}=setup(a,b,c);
  b.time=5400;tick(3);assert.deepEqual(a.calls,[5400]);assert.deepEqual(c.calls,[5400]);assert.deepEqual(b.calls,[]);assert.equal(a.state,2);assert.equal(b.state,1);tick(8);assert.equal(results.length,1);
  c.time=200;tick(3);assert.deepEqual(a.calls,[5400,200]);assert.deepEqual(b.calls,[200]);assert.equal(results.length,2);
});
test('ordinary playback, 2x, pause and buffering do not seek',()=>{
  const a=view('a',{state:1,rate:2}),b=view('b');const {tick}=setup(a,b);
  for(let i=0;i<30;i++){a.time+=1;tick();}a.state=2;tick(5);a.state=3;tick(5);a.state=1;a.time+=1;tick(3);assert.deepEqual(b.calls,[]);
});
test('rapid scrubbing coalesces, wait for buffering',()=>{
  const a=view('a'),b=view('b');const {tick}=setup(a,b);a.state=3;a.time=200;tick();a.time=400;tick();a.time=600;tick(5);assert.deepEqual(b.calls,[]);a.state=2;tick();assert.deepEqual(b.calls,[600]);
});
test('OFF and re-enable do not retroactively sync; manual still works',()=>{
  const a=view('a'),b=view('b');const {tick,sync,now}=setup(a,b);a.time=400;tick();sync.setEnabled(false,[a,b]);a.time=800;tick(5);assert.deepEqual(b.calls,[]);sync.setEnabled(true,[a,b]);tick(4);assert.deepEqual(b.calls,[]);assert.equal(sync.request(b,300,now()),'requested');tick(10);assert.deepEqual(a.calls,[]);assert.deepEqual(b.calls,[300]);a.time=900;tick(3);assert.deepEqual(b.calls,[300,900]);
});
test('manual seek suppresses delayed keyframe jumps on all views',()=>{
  const a=view('a',{delay:true}),b=view('b',{delay:true});const {tick,sync,now,results}=setup(a,b);sync.reset([a,b]);sync.request(a,5000,now());sync.request(b,5000,now());tick(4);a.time=4998;tick(4);b.time=5003;tick(8);assert.deepEqual(a.calls,[5000]);assert.deepEqual(b.calls,[5000]);assert.equal(results.length,0);
});
test('unstarted, ended, missing, live, too short skipped; buffering deferred',()=>{
  const a=view('a'),good=view('good'),others=[view('unstarted',{state:-1}),view('ended',{state:0}),view('missing',{source:null}),view('live',{source:{platform:'twitch',kind:'live'}}),view('short',{duration:200}),view('buffer',{state:3}),view('not ready',{ready:false}),view('hidden',{hidden:true})];const {tick,results}=setup(a,good,...others);a.time=300;tick(3);assert.deepEqual(good.calls,[300]);assert.ok(others.every(v=>!v.calls.length));assert.equal(results[0].skipped,others.length-1);assert.deepEqual(results[0].waiting,[others[5]]);
});
test('visibility rebaseline, first playback, duration change and long tick gap',()=>{
  const a=view('a',{state:-1}),b=view('b');const {tick,sync,now}=setup(a,b);a.state=1;a.time=500;tick(3);a.duration=8000;a.time=1000;tick(3);sync.reset([a,b]);a.time=1500;tick(3);a.time=2000;sync.tick([a,b],now()+5000);assert.deepEqual(b.calls,[]);
});
test('removed source does not dispatch pending seek',()=>{
  const a=view('a'),b=view('b');const {tick,sync,now}=setup(a,b);a.time=300;tick();sync.tick([b],now()+1000);assert.deepEqual(b.calls,[]);
});
test('Twitch SEEK small jump and synchronous programmatic event suppression',()=>{
  const a=view('a',{source:{platform:'twitch',kind:'vod'}}),b=view('b',{source:{platform:'twitch',kind:'vod'}});const {tick,sync,now,results}=setup(a,b);b.onSeek=()=>sync.nativeSeek(b,now());a.time=101;sync.nativeSeek(a,now());tick(3);assert.deepEqual(b.calls,[101]);tick(8);assert.deepEqual(a.calls,[]);assert.equal(results.length,1);
});
test('Twitch adapter reports VOD state, time, SEEK and pause preservation',()=>{
  const listeners={};let paused=true,seconds=10,seekEvents=0;let adapter;
  class Player {constructor(){ } addEventListener(e,fn){listeners[e]=fn;} getCurrentTime(){return seconds;} getDuration(){return 1000;} isPaused(){return paused;} seek(s){seconds=s;paused=false;listeners.seek();} pause(){paused=true;} }
  Object.assign(Player,{READY:'ready',PLAY:'play',PLAYING:'playing',PAUSE:'pause',ENDED:'ended',SEEK:'seek'});
  globalThis.location={hostname:'localhost'};
  createTwitchPlayer({Player},{id:'test',remove(){}},{kind:'vod',id:'123'},{ready:p=>adapter=p,state:()=>{},seek:()=>seekEvents++});listeners.ready();assert.equal(adapter.getPlayerState(),-1);paused=false;listeners.playing();assert.equal(adapter.getPlayerState(),1);paused=true;listeners.pause();assert.equal(adapter.getPlayerState(),2);adapter.seekTo(300);assert.equal(adapter.getCurrentTime(),300);assert.equal(paused,true);assert.equal(seekEvents,1);listeners.ended();assert.equal(adapter.getPlayerState(),-1);adapter.destroy();listeners.seek();assert.equal(seekEvents,1);
});
test('delayed short programmatic jump does not echo after premature arrival',()=>{
  const a=view('a',{delay:true}),b=view('b',{delay:true});const {tick,sync,now,results}=setup(a,b);sync.request(b,105,now());tick(6);b.time=105;tick(6);assert.deepEqual(a.calls,[]);assert.equal(results.length,0);
});

test('manual available only archive and test',()=>{
  for(const status of ['live','upcoming','',undefined])assert.equal(manualSeekAvailable(status),false);
  for(const status of ['archive','test'])assert.equal(manualSeekAvailable(status),true);
});
test('actual five test URLs parse identically across watch and live forms',()=>{
  const data=JSON.parse(readFileSync(new URL('../data/events/2026-11-06-100-to-0-enderdragon.json',import.meta.url)));
  const sources=data.teams[0].members.map(m=>parseSource(m.url));
  assert.deepEqual(sources.map(s=>s.id),['6rPqUyxsB04','Sx0lQ_vlKkU','BGyKtAEwhlc','2JOM0aWcwt8','avE4nMJzCPQ']);
  assert.ok(sources.every(s=>s.platform==='youtube'&&s.kind==='video'));
  const views=data.teams[0].members.map((m,i)=>view(m.name,{source:sources[i]}));
  const {tick,results,deferred}=setup(...views);views[1].state=3;views[0].time=5400;tick(3);
  assert.deepEqual(views.map(v=>v.calls.length),[0,0,1,1,1]);assert.deepEqual(results[0].waiting,[views[1]]);
  tick(4);views[1].state=1;tick();assert.deepEqual(views[1].calls,[5400]);assert.deepEqual(deferred[0].completed,[views[1]]);tick(10);assert.equal(results.length,1);
});
test('manual retry works while automatic sync is OFF',()=>{
  const a=view('a'),b=view('b',{state:3});const {sync,tick,now,deferred}=setup(a,b);sync.setEnabled(false,[a,b]);
  assert.equal(sync.request(b,600,now()),'deferred');tick(3);assert.deepEqual(b.calls,[]);b.state=2;tick();assert.deepEqual(b.calls,[600]);assert.deepEqual(deferred[0].completed,[b]);assert.equal(b.state,2);
});
test('deferred request expires and reports name; no late seek',()=>{
  const a=view('a'),b=view('b',{state:3});const {tick,deferred}=setup(a,b);a.time=300;tick(3);tick(20);assert.equal(deferred[0].failed[0].view.name,'b');assert.equal(deferred[0].failed[0].reason,'待機時間超過');b.state=2;tick(5);assert.deepEqual(b.calls,[]);
});
test('new source seek replaces deferred target; toggle OFF cancels it',()=>{
  const a=view('a'),b=view('b',{state:3});const {tick,sync}=setup(a,b);a.time=300;tick(3);a.time=800;tick(3);b.state=2;tick();assert.deepEqual(b.calls,[800]);
  tick(8);b.state=3;a.time=900;tick(3);sync.setEnabled(false,[a,b]);b.state=2;tick(4);assert.deepEqual(b.calls,[800]);
});
test('missing playback rate does not block seek detection',()=>{
  const a=view('a'),b=view('b');delete a.player.getPlaybackRate;const {tick}=setup(a,b);a.time=400;tick(3);assert.deepEqual(b.calls,[400]);
});
test('deferred view removed or never starts does not seek',()=>{
  const a=view('a'),b=view('b',{state:3});const {sync,tick,now}=setup(a,b);a.time=400;tick(3);b.disposed=true;sync.tick([a],now()+500);assert.equal(sync.deferred.size,0);assert.deepEqual(b.calls,[]);
  const c=view('c',{state:3});assert.equal(sync.request(c,500,now()),'deferred');c.state=-1;sync.tick([a,c],now()+1000);assert.deepEqual(c.calls,[]);assert.equal(sync.deferred.size,0);
});
