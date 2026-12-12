import { chatTarget, isMobileDevice, chatEnabled, canShowChat } from './players/chat.js';
import { INITIAL_VOLUME, parseTime, formatTime, manualSeekAvailable } from './seek.js';
import { AutoSync, AUTO_SYNC_INTERVAL, autoSyncAvailable } from './auto-sync.js';
import { clockConfig, clockTarget, clockFromView, clockFromInput, viewStart, viewTiming } from './clock-sync.js';
import { calculateLayout, calculateMainLayout } from './layout.js';
import { createYouTubeFrame, loadPlayerAPI } from './players/youtube.js';
import { parseSource, platformName } from './players/source.js';
import { loadTwitchAPI, createTwitchMount, createTwitchPlayer } from './players/twitch.js';
import { loadEvent, eventCounts, participantLabel, eventStatus } from './events.js';
// Mount the shared HTML before looking up any player controls.
// Resolve relative to this module, not the URL of an individual event page.
const loading = document.getElementById('player-loading');
try {
 const response = await fetch(new URL('../player-ui.html', import.meta.url));
 if (!response.ok) throw Error(`HTTP ${response.status}`);
 const template = document.createElement('template');
 template.innerHTML = await response.text();
 if (!template.content.querySelector('#app')) throw Error('共通UIの形式が不正です');
 loading.replaceWith(template.content);
} catch (error) {
 console.error(error);
 document.getElementById('player-loading-message').textContent = '視聴画面を読み込めませんでした。再読み込みしてください。';
 throw error;
}
const SCREEN_LIMIT=9, $=id=>document.getElementById(id);
let MAX=0, currentStatus='', clock=null, clockMode=false;
const mobile=isMobileDevice(navigator);
const app=$('app'), stage=$('stage'), tiles=$('tiles'), teamList=$('team-list');
const state={selected:[],focused:null,chatOpen:false,mainSize:'medium',columns:0,sidebarOpen:!matchMedia('(max-width:540px)').matches,collapsed:new Set(),query:''};
let teams=[], members=new Map(), memberButtons=new Map(), teamViews=new Map(), tileViews=new Map(), dragId=null;
const secondaryBreaks=Array.from({length:SCREEN_LIMIT-1},()=>{const node=document.createElement('div');node.className='secondary-break';node.hidden=true;node.setAttribute('aria-hidden','true');tiles.append(node);return node;});
const paths={plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',chevron:'<path d="m6 9 6 6 6-6"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',grip:'<circle cx="9" cy="5" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="19" r="1"/>',left:'<path d="m14 6-6 6 6 6"/>',right:'<path d="m10 6 6 6-6 6"/>',play:'<path d="m9 5 11 7-11 7z"/>'};
paths.volume='<path d="M11 5 6 9H3v6h3l5 4zM15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>';paths.mute='<path d="M11 5 6 9H3v6h3l5 4zM16 9l6 6m0-6-6 6"/>';
paths.focus='<rect x="3" y="3" width="18" height="12" rx="2"/><path d="M3 19h5m4 0h4m4 0h1"/>';paths.grid='<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>';paths.external='<path d="M13 5h6v6m0-6-9 9"/><path d="M19 13v6H5V5h6"/>';
const icon=name=>`<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
const el=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
function iconButton(name,label,callback,cls=''){const b=el('button',`icon-button ${cls}`.trim());b.type='button';b.innerHTML=icon(name);b.title=label;b.setAttribute('aria-label',label);if(callback)b.addEventListener('click',callback);return b;}
function announce(text){$('status').textContent=text;}
function setSidebar(open){state.sidebarOpen=open;app.classList.toggle('sidebar-hidden',!open);$('toggle-sidebar').setAttribute('aria-expanded',String(open));$('toggle-sidebar').setAttribute('aria-label',open?'メニューを閉じる':'メニューを開く');$('toggle-sidebar').title=open?'参加者メニューを閉じる (M)':'参加者メニューを開く (M)';$('empty-menu').hidden=open;requestAnimationFrame(updateLayout);}
function add(id){if(state.selected.includes(id)||state.selected.length>=MAX)return;state.selected.push(id);refresh(`${members.get(id).name}を追加しました`);}
function remove(id){if(!state.selected.includes(id))return;state.selected=state.selected.filter(x=>x!==id);if(state.focused===id){state.focused=null;state.chatOpen=false;}refresh(`${members.get(id).name}を削除しました`);}
function toggle(id){state.selected.includes(id)?remove(id):add(id);}
function addTeam(team){const missing=team.members.filter(m=>!state.selected.includes(m.id)),added=missing.slice(0,MAX-state.selected.length);if(!added.length)return;state.selected.push(...added.map(m=>m.id));refresh(`${team.name}から${added.length}人追加${added.length<missing.length?`（${MAX}画面の上限）`:'しました'}`);}
function removeTeam(team){const ids=new Set(team.members.map(m=>m.id));const before=state.selected.length;state.selected=state.selected.filter(id=>!ids.has(id));if(ids.has(state.focused)){state.focused=null;state.chatOpen=false;}refresh(`${team.name}から${before-state.selected.length}人削除しました`);}
function swap(a,b){if(a===b)return;const i=state.selected.indexOf(a),j=state.selected.indexOf(b);if(i<0||j<0)return;[state.selected[i],state.selected[j]]=[state.selected[j],state.selected[i]];refresh('視点の位置を入れ替えました');}
function move(id,delta){const target=state.selected[state.selected.indexOf(id)+delta];if(target)swap(id,target);}
function focus(id){state.focused=state.focused===id?null:id;const source=state.focused?parseSource(members.get(state.focused).url):null;state.chatOpen=canShowChat(currentStatus,mobile,source);refresh(state.focused?`${members.get(id).name}をメイン視点に設定`:'全体表示に戻しました');if(state.focused)stage.scrollTop=0;}
function restore(){if(!state.focused)return;state.focused=null;state.chatOpen=false;refresh('全体表示に戻しました');}
function clear(){state.selected=[];state.focused=null;state.chatOpen=false;refresh('すべての視点を削除しました');}
function buildSidebar(){
 for(const team of teams){
  const section=el('section','team');section.style.setProperty('--team-color',team.color);
  const header=el('div','team-header'), toggleBtn=el('button','team-toggle'),dot=el('span','team-dot'),name=el('span','',team.name),count=el('span','team-count',`0/${team.members.length}`),chevron=el('span','chevron');chevron.innerHTML=icon('chevron');
  toggleBtn.append(dot,name,count,chevron);toggleBtn.setAttribute('aria-expanded','true');toggleBtn.setAttribute('aria-controls',`members-${team.id}`);toggleBtn.addEventListener('click',()=>{state.collapsed.has(team.id)?state.collapsed.delete(team.id):state.collapsed.add(team.id);updateSidebar();});
  const addBtn=iconButton('plus',`${team.name}を一括追加`,()=>addTeam(team),'team-add');const removeBtn=iconButton('minus',`${team.name}を一括削除`,()=>removeTeam(team),'team-add');header.append(toggleBtn,addBtn,removeBtn);const list=el('div','team-members');list.id=`members-${team.id}`;
  for(const m of team.members){const b=el('button','member');b.type='button';b.dataset.member=m.id;const mark=el('span','member-mark'),label=el('span','member-name',m.name),urlState=el('span','member-url-state',parseSource(m.url)?.platform==='twitch'?'TW':parseSource(m.url)?'YT':m.url?'要確認':'未設定'),glyph=el('span','member-glyph');urlState.title=parseSource(m.url)?`${platformName(parseSource(m.url))} URL設定済み（配信状態は未確認）`:m.url?'未対応のURL':'URL未設定';glyph.innerHTML=icon('plus');b.append(mark,label,urlState,glyph);b.addEventListener('click',()=>toggle(m.id));const row=el('div','member-row');row.append(b);list.append(row);memberButtons.set(m.id,{b,glyph,row});}
  section.append(header,list);teamList.append(section);teamViews.set(team.id,{section,toggleBtn,count,addBtn,removeBtn,list});
 }
 const noResults=el('p','no-results','該当する実況者がいません');noResults.id='no-results';noResults.hidden=true;teamList.append(noResults);
}
function updateSidebar(){
 const q=state.query.trim().toLocaleLowerCase();let matches=0;
 for(const team of teams){const v=teamViews.get(team.id),count=team.members.filter(m=>state.selected.includes(m.id)).length;v.count.textContent=`${count}/${team.members.length}`;v.addBtn.disabled=count===team.members.length||state.selected.length>=MAX;v.removeBtn.disabled=count===0;
 const collapsed=state.collapsed.has(team.id)&&!q;v.section.classList.toggle('collapsed',collapsed);v.toggleBtn.setAttribute('aria-expanded',String(!collapsed));v.list.hidden=collapsed;let visible=0;
 for(const m of team.members){const {b,glyph,row}=memberButtons.get(m.id),selected=state.selected.includes(m.id),show=!q||`${m.name} ${team.name}`.toLocaleLowerCase().includes(q);row.hidden=!show;if(show)visible++;b.setAttribute('aria-pressed',String(selected));b.setAttribute('aria-label',`${m.name}を${selected?'削除':'追加'}`);b.title=selected?'削除':state.selected.length===MAX?`${MAX}画面の上限`:'追加';b.disabled=!selected&&state.selected.length===MAX;glyph.innerHTML=icon(selected?'minus':'plus');}v.section.hidden=!visible;matches+=visible;}
 if($('no-results'))$('no-results').hidden=matches>0;
}
function resetDrag(){dragId=null;for(const {tile} of tileViews.values())tile.classList.remove('dragging','drop-target');}
function makeTile(id){
 const m=members.get(id),tile=el('article','tile');tile.dataset.id=id;tile.style.setProperty('--team-color',m.color);tile.setAttribute('aria-label',m.name+'の視点');
 const header=el('div','tile-header'),handle=iconButton('grip','ドラッグして位置を入れ替え',null,'drag-handle');handle.draggable=true;
 const index=el('span','tile-index'),label=el('span','tile-name',m.name);label.title=m.name;
 if(clock){const view={source:parseSource(m.url)}, start=viewStart(clock,view), timing=viewTiming(clock,view);const method={manual:'手動補正',start:'開始記録','end-duration':'終了時刻から逆算'}[timing?.method];label.title+=start===null?(timing?.method==='conflict'?' ／ 時刻記録に不整合':' ／ 配信開始時刻未確認'):` ／ ${method} ${displayClock(start)} JST（試験）`;}
 const controls=el('div','tile-controls'),prev=iconButton('left',`${m.name}を前へ`,()=>move(id,-1)),next=iconButton('right',`${m.name}を後ろへ`,()=>move(id,1)),zoom=iconButton('focus',`${m.name}をメイン視点にする`,()=>focus(id)),close=iconButton('close',`${m.name}を削除`,()=>remove(id));controls.append(prev,next,zoom,close);header.append(handle,index,label,controls);
 const screen=el('div','tile-screen'),placeholder=el('div','placeholder'),play=el('div','placeholder-icon'),source=parseSource(m.url);play.innerHTML=icon('play');placeholder.append(play,el('span','',m.url?'URLを確認してください':'配信URL未設定'));screen.append(placeholder,el('span','team-tag',m.teamName));
 if(source){tile.dataset.platform=source.platform;const service=platformName(source);const badge=el('span','tile-platform',source.platform==='twitch'?'TW':'YT');badge.dataset.platform=source.platform;badge.title=service;header.insertBefore(badge,label);const link=el('a','youtube-link');link.innerHTML=icon('external');link.href=source.url;link.target='_blank';link.rel='noopener noreferrer';link.title=`${service}で開く`;link.setAttribute('aria-label',`${m.name}を${service}で開く`);controls.prepend(link);}
 const audio=el('div','tile-audio'), mute=iconButton('mute',`${m.name}のミュートを解除`,()=>toggleMute(view),'mute-button');mute.disabled=true;
 const slider=el('input','volume-slider');slider.type='range';slider.min='0';slider.max='100';slider.value=String(INITIAL_VOLUME);slider.disabled=true;slider.setAttribute('aria-label',`${m.name}の音量`);slider.title=`${m.name}の音量を調整`;
 const percent=el('span','volume-percent',`${INITIAL_VOLUME}%`), audioStatus=el('span','audio-status',source?'接続準備中':'配信URL未設定');audioStatus.setAttribute('role','status');
 if(source){audio.append(mute,slider,percent,audioStatus);}else{audio.append(audioStatus);}
 slider.addEventListener('input',()=>{if(!view.ready)return;view.volume=Number(slider.value);view.pendingUntil=Date.now()+800;view.player.setVolume(view.volume);renderAudio(view);});
 tile.append(header,screen,audio);
 handle.addEventListener('dragstart',e=>{dragId=id;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',id);if(e.dataTransfer.setDragImage)e.dataTransfer.setDragImage(tile,20,20);tile.classList.add('dragging');});handle.addEventListener('dragend',resetDrag);
 tile.addEventListener('dragover',e=>{if(!dragId||dragId===id)return;e.preventDefault();e.dataTransfer.dropEffect='move';tile.classList.add('drop-target');});tile.addEventListener('dragleave',e=>{if(!tile.contains(e.relatedTarget))tile.classList.remove('drop-target');});tile.addEventListener('drop',e=>{if(!dragId)return;e.preventDefault();const from=dragId;resetDrag();swap(from,id);});
 tiles.append(tile);const view={tile,index,prev,next,zoom,handle,screen,source,frame:null,name:m.name,mute,slider,percent,audioStatus,muted:true,volume:INITIAL_VOLUME,ready:false,player:null,loading:false,disposed:false,pendingUntil:0};tileViews.set(id,view);return view;
}
// Preserve the iframe DOM node across position changes and focus mode.
// Focus changes only CSS order and size. No video nodes are moved or paused.
function renderAudio(v){
 v.mute.disabled=v.slider.disabled=!v.ready;
 const silent=v.muted||v.volume===0;
 v.mute.innerHTML=icon(silent?'mute':'volume');
 v.mute.title=v.muted?`${v.name}のミュートを解除`:`${v.name}をミュート`;
 v.mute.setAttribute('aria-label',v.mute.title);v.mute.setAttribute('aria-pressed',String(v.muted));
 v.slider.value=String(v.volume);v.percent.textContent=`${v.volume}%`;
 if(v.ready)v.audioStatus.textContent=v.muted?'ミュート':v.volume===0?'音量0':'音声ON';
}
function toggleMute(v){if(!v.ready)return;v.muted=!v.muted;v.pendingUntil=Date.now()+800;v.muted?v.player.mute():v.player.unMute();renderAudio(v);}
const describeFailures=items=>items.map(({view,reason})=>`${view.name}（${reason}）`).join('、');
function displayClock(absolute){return absolute===null?'時刻未確認':formatTime(Math.round((absolute-clock.base)/1000));}
const autoSync=new AutoSync(({view,seconds,requested,waiting,failures})=>{
 const targetLabel=clockMode?`${displayClock(clockFromView(clock,view,seconds))} (JST・試験)` : formatTime(seconds);
 announce(`自動同期：${view.name} → ${targetLabel} ／ 移動指示 ${requested}件${waiting.length?' ／ 読込待ち：'+waiting.map(v=>v.name).join('、'):''}${failures.length?' ／ 対象外：'+describeFailures(failures):''}`);
},({completed,failed,remaining})=>{
 announce(`同期の再試行${completed.length?' ／ 移動指示：'+completed.map(v=>v.name).join('、'):''}${failed.length?' ／ 対象外：'+describeFailures(failed):''}${remaining?` ／ 読込待ち ${remaining}件`:''}`);
},(source,target,seconds)=>clockMode?clockTarget(clock,target,clockFromView(clock,source,seconds)):seconds);
function setClockMode(on){
 clockMode=!!clock&&on;
 autoSync.reset(tileViews.values());
 const button=$('clock-sync');button.hidden=!clock;button.setAttribute('aria-pressed',String(clockMode));
 button.textContent=clockMode?'配信時刻（試験）':'経過時間';
 const input=$('seek-time');input.value='';input.removeAttribute('aria-invalid');
 input.placeholder=clockMode?'19:00:00':'1:30:00';
 const label=clockMode?'配信時刻（JST）':'再生時間';
 $('seek-label').textContent=label;input.setAttribute('aria-label',label+'（時:分:秒）');
 input.title=clockMode?'大会当日の日本時間。翌日は24時以降で指定。開始時刻未確認の動画は対象外。':'時:分:秒。各動画を一度再生してから操作してください';
 $('seek-all').title=clockMode?'指定した配信時刻へ移動（開始時刻が分かる視点のみ）':'選択中の全動画を指定した経過時間へ移動';
 if(clockMode)announce('配信時刻同期（試験）：開始時刻を確認できる視点のみ。不整合のある視点は除外。記録の精度・配信遅延によりずれる場合があります。');
 else if(clock)announce('経過時間同期');
}
function setAutoSync(enabled){
 const on=autoSyncAvailable(currentStatus)&&enabled;
 autoSync.setEnabled(on,tileViews.values());
 const button=$('auto-sync');button.hidden=!autoSyncAvailable(currentStatus);
 button.setAttribute('aria-pressed',String(on));button.textContent=`自動同期 ${on?'ON':'OFF'}`;
}
function seekAll(event){
 event.preventDefault();
 if(!manualSeekAvailable(currentStatus))return;
 const input=$('seek-time'), seconds=parseTime(input.value);
 if(seconds===null){input.setAttribute('aria-invalid','true');announce('時間は 1:30:00 の形式で入力してください');input.focus();return;}
 input.removeAttribute('aria-invalid');input.value=formatTime(seconds);
 autoSync.reset(tileViews.values());
 let requested=0;const waiting=[],skipped=[];
 for(const v of tileViews.values()){
  
  const target=clockMode?clockTarget(clock,v,clockFromInput(clock,seconds)):seconds;
  const result=typeof target==='number'?autoSync.request(v,target,performance.now()):target;
  if(result==='requested')requested++;
  else if(result==='deferred')waiting.push(v);
  else skipped.push({view:v,reason:result});
 }
 const details=describeFailures(skipped);
 announce(`${formatTime(seconds)}${clockMode?' (JST・試験)':''}：移動指示 ${requested}件${waiting.length?' ／ 読込待ち：'+waiting.map(v=>v.name).join('、'):''}${details?' ／ 対象外：'+details:''}`);
}
function muteAll(){for(const v of tileViews.values()){v.muted=true;if(v.ready){v.pendingUntil=Date.now()+800;v.player.mute();renderAudio(v);}}announce('すべての音声をミュートしました');}
function syncAudio(v){if(!v.ready||Date.now()<v.pendingUntil)return;try{const vol=v.player.getVolume(),muted=v.player.isMuted();if(Number.isFinite(vol))v.volume=vol;if(typeof muted==='boolean')v.muted=muted;renderAudio(v);}catch{}}
function dispose(v){v.disposed=true;clearTimeout(v.readyTimer);v.ready=false;try{v.player?.destroy();}catch{}v.frame?.remove();v.tile.remove();}
function playerError(v,message){if(v.disposed)return;clearTimeout(v.readyTimer);v.ready=false;v.audioStatus.textContent=message;renderAudio(v);}
async function syncPlayer(v){
 if(!v.source||v.disposed)return;
 if(v.frame||v.loading)return;
 v.loading=true;v.audioStatus.textContent='接続中';
 try{
  if(v.source.platform==='twitch'){
   const Twitch=await loadTwitchAPI();if(v.disposed)return;
   v.frame=createTwitchMount();v.screen.append(v.frame);v.screen.classList.add('has-player');
   v.readyTimer=setTimeout(()=>playerError(v,'接続タイムアウト'),20000);
   v.player=createTwitchPlayer(Twitch,v.frame,v.source,{ready:player=>{if(v.disposed)return;clearTimeout(v.readyTimer);v.player=player;v.ready=true;v.muted=true;player.mute();player.setVolume(v.volume);v.pendingUntil=Date.now()+800;renderAudio(v);},state:(playing)=>{if(v.disposed)return;syncAudio(v);},seek:()=>{if(!v.disposed&&!document.hidden)autoSync.nativeSeek(v,performance.now());}});
   return;
  }
  const YT=await loadPlayerAPI();if(v.disposed)return;
  v.frame=createYouTubeFrame(v.source.id,v.name);v.screen.append(v.frame);v.screen.classList.add('has-player');
  v.readyTimer=setTimeout(()=>playerError(v,'接続タイムアウト'),20000);
  v.player=new YT.Player(v.frame,{events:{
   onReady:e=>{if(v.disposed)return;clearTimeout(v.readyTimer);v.player=e.target;v.ready=true;v.muted=true;v.player.mute();v.player.setVolume(v.volume);v.pendingUntil=Date.now()+800;renderAudio(v);},
   onStateChange:e=>{if(v.disposed)return;syncAudio(v);},
   onError:e=>{playerError(v,`再生エラー ${e.data}`);}
  }});
 }catch(e){console.warn(e);playerError(v,'接続できません');}
 finally{v.loading=false;}
}
// Poll only metadata of already-created players, including native volume controls.
setInterval(()=>{
 for(const v of tileViews.values())syncAudio(v);
 if(!document.hidden&&manualSeekAvailable(currentStatus))autoSync.tick(tileViews.values(),performance.now());
},AUTO_SYNC_INTERVAL);
document.addEventListener('visibilitychange',()=>autoSync.reset(tileViews.values()));
// Only one chat iframe, opened on focus and removed when closed.
let chatKey=null;
function updateChat(){
 const allowed=canShowChat(currentStatus,mobile,tileViews.get(state.focused)?.source);
 if(!allowed)state.chatOpen=false;
 const visible=allowed&&state.chatOpen, panel=$('chat-panel'), toggle=$('chat-toggle');
 toggle.hidden=!allowed;toggle.setAttribute('aria-expanded',String(visible));toggle.querySelector('span').textContent=visible?'チャットを閉じる':'チャット';toggle.title=visible?'メイン視点のチャットを閉じる':'メイン視点のチャットを表示';panel.hidden=!visible;
 if(!visible){$('chat-content').replaceChildren();chatKey=null;return;}
 const v=tileViews.get(state.focused);if(!v)return;
 if(chatKey===state.focused)return;chatKey=state.focused;
 $('chat-title').textContent=v.name+'のチャット';const external=$('chat-external');external.hidden=!v.source;if(v.source)external.href=v.source.url;else external.removeAttribute('href');
 const result=chatTarget(v.source,location.hostname,mobile,location.protocol), content=$('chat-content');content.replaceChildren();
 if(result.url){const frame=el('iframe','chat-frame');frame.title=v.name+'の公式チャット';frame.src=result.url;content.append(frame);}
 content.append(el('p','chat-note',result.message));
}
function setChat(open){state.chatOpen=open&&canShowChat(currentStatus,mobile,tileViews.get(state.focused)?.source);updateChat();updateLayout();}
function updateTiles(){
 for(const [id,view] of tileViews)if(!state.selected.includes(id)){dispose(view);tileViews.delete(id);}
 state.selected.forEach((id,i)=>{const v=tileViews.get(id)||makeTile(id),focused=state.focused===id;syncPlayer(v);v.tile.classList.toggle('main-tile',focused);v.tile.style.setProperty('--order',focused?0:i*2+3);v.index.textContent=String(i+1).padStart(2,'0');v.prev.disabled=i===0;v.next.disabled=i===state.selected.length-1;v.handle.disabled=state.selected.length<2;v.handle.draggable=!v.handle.disabled;v.zoom.innerHTML=icon(focused?'grid':'focus');v.zoom.title=focused?'全体表示':`${members.get(id).name}をメイン視点にする`;v.zoom.setAttribute('aria-label',v.zoom.title);v.zoom.setAttribute('aria-pressed',String(focused));});
 $('empty').hidden=state.selected.length>0;tiles.hidden=state.selected.length===0;$('count').textContent=state.selected.length;$('clear').disabled=!state.selected.length;$('mute-all').disabled=!state.selected.some(id=>parseSource(members.get(id).url));$('restore').hidden=!state.focused;$('main-size-control').hidden=!state.focused;$('seek-all').disabled=!manualSeekAvailable(currentStatus)||!state.selected.some(id=>parseSource(members.get(id).url));$('seek-time').disabled=$('seek-all').disabled;
 tiles.classList.toggle('focused-layout',!!state.focused);$('focus-break').hidden=!state.focused||state.selected.length<2;updateChat();updateLayout();
}
function updateLayout(){
 const count=state.selected.length;
 for(const node of secondaryBreaks)node.hidden=true;
 if(!count){$('layout-label').textContent='自動レイアウト';stage.style.alignItems='flex-start';stage.style.justifyContent='center';return;}
 const s=getComputedStyle(stage),w=Math.max(1,stage.clientWidth-parseFloat(s.paddingLeft)-parseFloat(s.paddingRight)),h=Math.max(1,stage.clientHeight-parseFloat(s.paddingTop)-parseFloat(s.paddingBottom)),header=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--tile-head'))+parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--audio-head'))+2;
 const twitch=state.selected.some(id=>parseSource(members.get(id).url)?.platform==='twitch');
 const min=twitch?(w<536?402:536):(w<358?202:358),minVideoHeight=twitch?300:200,available=Math.max(w,min);
 if(state.focused){
  const layout=calculateMainLayout({count,width:available,height:h,header,minTile:min,minVideoHeight,chat:state.chatOpen,size:state.mainSize,columns:state.columns});
  tiles.style.setProperty('--tile-width',`${layout.others.tileWidth}px`);
  tiles.style.setProperty('--grid-width',`${layout.available}px`);tiles.style.setProperty('--main-width',`${layout.mainWidth}px`);tiles.style.setProperty('--chat-width',`${layout.chatWidth}px`);tiles.style.setProperty('--chat-height',`${layout.chatHeight}px`);
  const otherIds=state.selected.filter(id=>id!==state.focused);
  // CSS order + zero-height breaks enforce the chosen columns without moving iframe nodes.
  for(let i=layout.others.columns;i<otherIds.length;i+=layout.others.columns){const node=secondaryBreaks[i-1];node.hidden=false;node.style.order=String(state.selected.indexOf(otherIds[i-1])*2+4);}
  stage.style.alignItems='flex-start';stage.style.justifyContent='flex-start';$('layout-label').textContent=otherIds.length?`他視点 ${layout.others.columns}列`:'メイン視点';
 }else{
  const layout=calculateLayout(count,available,h,10,header,min,state.columns);
  tiles.style.setProperty('--tile-width',`${layout.tileWidth}px`);tiles.style.setProperty('--grid-width',`${layout.gridWidth}px`);
  const rows=Math.ceil(count/layout.columns),overflow=rows*(Math.max((layout.tileWidth-2)*9/16,minVideoHeight)+header)+(rows-1)*10>h;
  stage.style.alignItems=overflow?'flex-start':'center';stage.style.justifyContent=layout.gridWidth>w?'flex-start':'center';$('layout-label').textContent=`${layout.columns}列 × ${rows}行`;
 }
}
function refresh(message){updateSidebar();updateTiles();if(message)announce(message);}
$('chat-toggle').addEventListener('click',()=>setChat(!state.chatOpen));$('chat-close').addEventListener('click',()=>{setChat(false);$('chat-toggle').focus();});
$('clock-sync').addEventListener('click',()=>setClockMode(!clockMode));
$('auto-sync').addEventListener('click',()=>{setAutoSync(!autoSync.enabled);announce(`自動同期 ${autoSync.enabled?'ON':'OFF'}`);});
$('seek-form').addEventListener('submit',seekAll);$('seek-time').addEventListener('input',e=>e.target.removeAttribute('aria-invalid'));
$('toggle-sidebar').addEventListener('click',()=>setSidebar(!state.sidebarOpen));$('empty-menu').addEventListener('click',()=>{setSidebar(true);});$('clear').addEventListener('click',clear);$('mute-all').addEventListener('click',muteAll);$('restore').addEventListener('click',restore);$('search').addEventListener('input',e=>{state.query=e.target.value;updateSidebar();});
// Reuse the empty-state guide; opening help never remounts or pauses players.
const helpDialog=$('help-dialog'),helpOpen=$('help-open');
for(const node of document.querySelectorAll('.empty-guide > .guide-grid, .empty-guide > .guide-note'))$('help-body').append(node.cloneNode(true));
helpOpen.addEventListener('click',()=>{if(!helpDialog.open)helpDialog.showModal();});
$('help-close').addEventListener('click',()=>helpDialog.close());
$('help-done').addEventListener('click',()=>helpDialog.close());
helpDialog.addEventListener('close',()=>helpOpen.focus({preventScroll:true}));
$('column-count').addEventListener('change',e=>{state.columns=Number(e.target.value);updateLayout();});
$('main-size').addEventListener('change',e=>{state.mainSize=e.target.value;updateLayout();stage.scrollTop=0;});
window.addEventListener('keydown',e=>{if(helpDialog.open)return;if(e.key==='Escape')restore();if(e.key.toLowerCase()==='m'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement.tagName))setSidebar(!state.sidebarOpen);});
new ResizeObserver(updateLayout).observe(stage);setSidebar(state.sidebarOpen);
try{
 const id=new URLSearchParams(location.search).get('event');
 // The catalogue controls discovery only. A valid event JSON can also be shared directly.
 if(!id)throw Error('企画が指定されていません');
 const data=await loadEvent(id);currentStatus=data.status||'';
 clock=clockConfig(data);setClockMode(false);
 setAutoSync(true);
 $('seek-form').hidden=!manualSeekAvailable(currentStatus);
 for(const node of document.querySelectorAll('.manual-seek-guide'))node.hidden=!manualSeekAvailable(currentStatus);
 for(const node of document.querySelectorAll('.auto-sync-guide'))node.hidden=!autoSyncAvailable(currentStatus);
 for(const node of document.querySelectorAll('.chat-guide'))node.hidden=!chatEnabled(currentStatus,mobile);
 teams=data.teams;const c=eventCounts(data);MAX=Math.min(SCREEN_LIMIT,c.total);
 document.title=`${data.event} | MultiView`;$('event-title').textContent=data.event;$('event-title').title=data.event;const badge=$('event-status');badge.textContent=eventStatus(data.status);badge.dataset.status=data.status||'';badge.hidden=!badge.textContent;
 $('participant-count').textContent=participantLabel(c);$('max-count').textContent=MAX;$('empty-max').textContent=`最大${MAX}画面`;
 for(const team of teams)for(const m of team.members)members.set(m.id,{...m,color:team.color,teamName:team.name});
 buildSidebar();refresh();if(!c.total)announce('参加者が登録されていません');
}catch(error){console.error(error);$('event-title').textContent='企画を読み込めません';$('event-title').title='企画を読み込めません';teamList.textContent='企画データを読み込めませんでした。企画一覧から選択してください。';const a=el('a','brand-home','企画一覧に戻る');a.href='./index.html';teamList.append(a);announce('企画データの読み込みに失敗しました');}
