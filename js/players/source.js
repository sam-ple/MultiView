import {parseVideoId} from './youtube.js';
import {parseTwitchURL} from './twitch.js';
export function parseSource(value){const id=parseVideoId(value);return id?{platform:'youtube',kind:'video',id,url:`https://www.youtube.com/watch?v=${id}`}:parseTwitchURL(value);}
export function sourceKey(source){return source?`${source.platform}:${source.kind}:${source.id}`:null;}
export function platformName(source){return source?.platform==='twitch'?'Twitch':'YouTube';}
