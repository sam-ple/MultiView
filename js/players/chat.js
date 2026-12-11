// Device policy is independent of viewport width (e.g. a resized PC window).
export function isMobileDevice(nav){
 return !!nav.userAgentData?.mobile||/Android|iPhone|iPad|iPod|Mobile/i.test(nav.userAgent||'')||(nav.platform==='MacIntel'&&nav.maxTouchPoints>1);
}
export function chatEnabled(status,mobile){return !mobile&&['upcoming','live','test'].includes(status);}
export function canShowChat(status,mobile,source){return chatEnabled(status,mobile)&&!!source&&(source.platform==='youtube'||(source.platform==='twitch'&&source.kind==='live'));}
// Official chat only; never infer live status from a YouTube video ID.
export function chatTarget(source, hostname, mobile=false, protocol='https:') {
 if(mobile)return {message:'モバイル端末ではチャットを表示しません。公式ページをご利用ください。'};
 if(!source)return {message:'配信URLが未設定です。'};
 if(!hostname||protocol!=='https:')return {message:'チャットの埋め込みはHTTPS公開ページでお試しください。'};
 if(source.platform==='youtube'){
  const url=new URL('https://www.youtube.com/live_chat');url.searchParams.set('v',source.id);url.searchParams.set('embed_domain',hostname);url.searchParams.set('dark_theme','1');
  return {url:url.href,message:'ライブ配信時のみ利用できます。配信終了後やログイン・Cookie制限により表示・投稿できない場合があります。'};
 }
 if(source.kind!=='live')return {message:'Twitchのアーカイブのチャットリプレイはこの方式では表示できません。公式動画ページをご利用ください。'};
 const url=new URL(`https://www.twitch.tv/embed/${source.id}/chat`);url.searchParams.set('parent',hostname);url.searchParams.set('darkpopout','1');
 return {url:url.href,message:'Twitch公式のチャンネルチャットです。投稿にはログインが必要です。'};
}
