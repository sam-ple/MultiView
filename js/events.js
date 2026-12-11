// Static event catalogue. No external API or live-status lookup.
const root=new URL('../data/',import.meta.url);
const validId=id=>typeof id==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id);
async function readJSON(url){const r=await fetch(url,{cache:'no-cache'});if(!r.ok)throw Error(`HTTP ${r.status}`);return r.json();}
export async function loadEvents(){const d=await readJSON(new URL('events.json',root));if(!Array.isArray(d.events)||d.events.some(e=>!validId(e.id)||typeof e.title!=='string')||new Set(d.events.map(e=>e.id)).size!==d.events.length)throw Error('企画一覧の形式が不正です');return d.events;}
export async function loadEvent(id){if(!validId(id))throw Error('企画IDが不正です');const d=await readJSON(new URL(`events/${id}.json`,root));if(typeof d.event!=='string'||!Array.isArray(d.teams))throw Error('企画データの形式が不正です');const groups=new Set(),members=new Set();for(const t of d.teams){if(!t||typeof t.id!=='string'||groups.has(t.id)||typeof t.name!=='string'||!Array.isArray(t.members))throw Error('グループの形式が不正です');groups.add(t.id);for(const m of t.members){if(!m||typeof m.id!=='string'||members.has(m.id)||typeof m.name!=='string'||(m.url!=null&&typeof m.url!=='string'))throw Error('参加者の形式が不正です');members.add(m.id);}}return d;}
export function eventCounts(data){let participants=0,extra=0,registered=0;for(const t of data.teams)for(const m of t.members){if(t.kind==='extra')extra++;else participants++;if(typeof m.url==='string'&&m.url.trim())registered++;}return {participants,extra,registered,total:participants+extra};}
export function participantLabel(c){return `${c.participants}名${c.extra?` + 配信${c.extra}枠`:''}`;}
export function playerURL(id){return `./player.html?event=${encodeURIComponent(id)}`;}

export function eventStatus(value){return ({upcoming:"開催予定",live:"ライブ",archive:"アーカイブ",test:"検証用"})[value]||"";}
