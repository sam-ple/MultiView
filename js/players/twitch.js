// Official Twitch interactive embed. No Helix API, token, or autoplay.
export function parseTwitchURL(value){
 if(typeof value!=='string'||!value.trim())return null;
 try{const u=new URL(value.trim());if(!['http:','https:'].includes(u.protocol)||u.username||u.password||u.port||!['twitch.tv','www.twitch.tv','m.twitch.tv'].includes(u.hostname))return null;
 const p=u.pathname.split('/').filter(Boolean);
 if(p.length===2&&p[0].toLowerCase()==='videos'&&/^\d+$/.test(p[1]))return {platform:'twitch',kind:'vod',id:p[1],url:`https://www.twitch.tv/videos/${p[1]}`};
 if(p.length===1&&/^[a-zA-Z0-9_]{1,25}$/.test(p[0])&&!['videos','directory','downloads','settings','subscriptions','inventory','wallet','search','login','signup','drops','turbo','jobs','prime','store','team','p','about','privacy','legal'].includes(p[0].toLowerCase())){const id=p[0].toLowerCase();return {platform:'twitch',kind:'live',id,url:`https://www.twitch.tv/${id}`};}
 }catch{}return null;
}
let apiPromise;
export function loadTwitchAPI(){
 if(window.Twitch?.Player)return Promise.resolve(window.Twitch);
 if(apiPromise)return apiPromise;
 apiPromise=new Promise((resolve,reject)=>{const script=document.createElement('script');const fail=()=>{clearTimeout(timer);script.remove();apiPromise=undefined;reject(Error('Twitch Player API unavailable'));};const timer=setTimeout(fail,15000);script.src='https://player.twitch.tv/js/embed/v1.js';script.onload=()=>{if(!window.Twitch?.Player){fail();return;}clearTimeout(timer);resolve(window.Twitch);};script.onerror=fail;document.head.append(script);});return apiPromise;
}
let nextMount=0;
export function createTwitchMount(){const mount=document.createElement('div');mount.className='twitch-mount';mount.id=`twitch-player-${++nextMount}`;return mount;}
export function createTwitchPlayer(Twitch,mount,source,callbacks){
 if(!location.hostname)throw Error('HTTPS hosting is required');
 const options={width:'100%',height:'100%',parent:[location.hostname],autoplay:false,muted:true};
 if(source.kind==='vod')options.video=`v${source.id}`;else options.channel=source.id;
 const player=new Twitch.Player(mount.id,options);let disposed=false,started=false;
 const adapter={mute:()=>player.setMuted(true),unMute:()=>player.setMuted(false),setVolume:v=>player.setVolume(Math.max(0,Math.min(100,v))/100),getVolume:()=>Math.round(player.getVolume()*100),isMuted:()=>player.getMuted(),pauseVideo:()=>player.pause(),getDuration:()=>source.kind==='vod'?player.getDuration():0,getCurrentTime:()=>player.getCurrentTime(),getPlayerState:()=>!started?-1:player.isPaused()?2:1,seekTo:seconds=>{if(source.kind!=='vod')throw Error('Live seek unavailable');const paused=player.isPaused();player.seek(seconds);if(paused)player.pause();},destroy:()=>{disposed=true;try{player.pause();}catch{}mount.remove();}};
 player.addEventListener(Twitch.Player.READY,()=>{if(!disposed)callbacks.ready(adapter);});
 for(const event of [Twitch.Player.PLAY,Twitch.Player.PLAYING,Twitch.Player.PAUSE,Twitch.Player.ENDED])if(event)player.addEventListener(event,()=>{if(!disposed){if(event===Twitch.Player.PLAYING)started=true;if(event===Twitch.Player.ENDED)started=false;callbacks.state(event===Twitch.Player.PLAY||event===Twitch.Player.PLAYING);}});
 if(source.kind==='vod'&&Twitch.Player.SEEK)player.addEventListener(Twitch.Player.SEEK,()=>{if(!disposed&&started)callbacks.seek?.();});
 return adapter;
}
