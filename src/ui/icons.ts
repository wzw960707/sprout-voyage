const glyphs:Record<string,string>={
  sound:'<path d="M3 13h6l8-7v24l-8-7H3z" fill="currentColor"/><path d="M22 12q5 6 0 12M27 7q10 11 0 22"/>',
  mute:'<path d="M3 13h6l8-7v24l-8-7H3z" fill="currentColor"/><path d="m23 13 10 10m0-10L23 23"/>',
  settings:'<path fill-rule="evenodd" fill="currentColor" stroke-width="1.8" d="M14 3h8l1 4 3 2 4-1 4 6-3 4v2l3 3-4 6-5-1-3 2-1 4h-7l-1-4-3-2-4 1-4-6 3-3v-3l-3-4 4-6 4 1 3-1z M18 11a7 7 0 1 0 .001 14 7 7 0 1 0 0-14"/>',
  plus:'<path d="M18 7v22M7 18h22" stroke-width="6"/>',
  x:'<path d="M8 8l20 20M28 8L8 28" stroke-width="6"/>',
  ok:'<path d="M6 19l8 8L31 9" stroke-width="5"/>',
  prev:'<path d="M22 7L11 18l11 11" stroke-width="5"/>',
  next:'<path d="M14 7l11 11-11 11" stroke-width="5"/>',
  lock:'<rect x="7" y="15" width="22" height="17" rx="4" fill="currentColor"/><path d="M11 15V9a7 7 0 1 1 14 0v6"/>',
  idea:'<path d="M5 28Q3 7 30 5Q34 29 10 29Z" fill="#9be34d" stroke="#4d8f2b"/><path d="M5 32 24 13" stroke="#eaffb0" stroke-width="2.7"/><path d="m27 5 2 4 4 2-4 2-2 4-2-4-4-2 4-2Z" fill="#fff4a3" stroke="#d88b2b" stroke-width="1.4"/>',
  down:'<path d="M18 5v24M7 19l11 11 11-11" stroke-width="5"/>',
  leaf:'<path d="M5 29Q1 8 31 5Q35 31 10 29Z" fill="#86c944" stroke="#499725"/><path d="M3 33l20-19" stroke="#499725"/>'
}
export const icon=(name:string)=>'<svg aria-hidden="true" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round">'+glyphs[name]+'</svg>'
export const art=(name:string,label='',cls='')=>'<img class="'+cls+'" src="'+import.meta.env.BASE_URL+'art/'+name+'.webp" alt="'+label+'" draggable="false"/>'
export const petArt=(c:number)=>art('pet'+c)
export const btn=(act:string,content:string,cls='',title='',disabled=false)=>'<button type="button" class="'+cls+'" data-act="'+act+'" '+(title?'aria-label="'+title+'" title="'+title+'"':'')+(disabled?' disabled':'')+'>'+content+'</button>'
