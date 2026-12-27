import sharp from 'sharp'
export const c=(x,y,r,f,attr='')=>e(x,y,r,r,f,attr)
export const e=(x,y,rx,ry,f,attr='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'" '+attr+'/>'
export const p=(d,f,stroke='',w=1,attr='')=>'<path d="'+d+'" fill="'+f+'" '+(stroke?'stroke="'+stroke+'" stroke-width="'+w+'"':'')+' '+attr+'/>'
export const rect=(x,y,w,h,r,f,attr='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" '+attr+'/>'
export const g=(transform,inside,attrs='')=>'<g transform="'+transform+'" '+attrs+'>'+inside+'</g>'
export const use=id=>'url(#'+id+')'
const stops=s=>s.map((str,i)=>{const [col,v='1',offset=i/(s.length-1)]=str.split(':');return '<stop offset="'+offset+'" stop-color="'+col+'" stop-opacity="'+v+'"/>'}).join('')
export const rad=(id,s,cx=.43,cy=.31,r=.72)=>'<radialGradient id="'+id+'" cx="'+cx+'" cy="'+cy+'" r="'+r+'">'+stops(s)+'</radialGradient>'
export const lin=(id,s,x2=0,y2=1)=>'<linearGradient id="'+id+'" x2="'+x2+'" y2="'+y2+'">'+stops(s)+'</linearGradient>'
export const mirror=inside=>inside+g('translate(200 0) scale(-1 1)',inside)
export const white='#fff', milk='#fff9dc', chocolate='#57251d'
export const rotate=(deg,x,y,s)=>g('rotate('+deg+' '+x+' '+y+')',s)
export function star(x,y,r,f,n=5,k=.54,stroke='',w=1){
  const xy=(a,d)=>[x+Math.sin(a)*r*d,y-Math.cos(a)*r*d].join(' ')
  const pts=Array.from({length:2*n},(_,i)=>xy(i*Math.PI/n,i%2?k:1))
  return p('M'+pts.join(' L')+'Z',f,stroke,w)
}
export const svg=(w,h,defs,inside)=>'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" width="'+w+'" height="'+h+'" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+inside+'</svg>'
export const raster=async(name,w,h,defs,body,width=256,quality=95)=>{
  const source=svg(w,h,defs,body)
  await sharp(Buffer.from(source),{density:Math.max(72,Math.ceil(144*width/w)),unlimited:true}).resize({width}).webp({quality,alphaQuality:100,effort:5}).toFile('public/art/'+name+'.webp')
}
export const shine=(x,y,w,h,deg=0,opacity=.75)=>rotate(deg,x,y,e(x,y,w,h,white,'opacity="'+opacity+'"'))
export const basic=rad('gold',['#fffbd0','#ffdc38','#ffa00a','#cb4a0c'])+
  lin('butter',['#fffccd','#ffd335','#ff9309'])+lin('leaf',['#baff3b','#72d31d','#219837','#156332'])+
  rad('cream',['#ffffff','#fffef1','#ffebc6','#ffbf8c'])+rad('peach',['#ff8c95','#ff253f','#ba123a'])+
  rad('pink',['#ffdfcb','#ffb7a7','#ff7892','#e54d68'])+rad('gloss',['#fff:.65','#fff:0'],.5,.5,.5)
export function leaf(x,y,rot,size=1,shade='leaf'){
  return g('translate('+x+' '+y+') rotate('+rot+') scale('+size+')',
    p('M0 0 Q-33 -30 0 -63 Q35 -24 0 0',use(shade),'#29762e',1.5)+p('M0 -4 Q-3 -30 0 -51 Q1 -30 3 -6','#efff97','','','opacity=".58"')+shine(-7,-36,3,9,13,.45))
}
export function daisy(x,y,r,n=7){
  let s=''
  for(let i=0;i<n;i++)s+=rotate(i*360/n,0,0,e(0,-15,9,15,use('cream'),'stroke="#eb982c" stroke-width=".8"'))
  return g('translate('+x+' '+y+') scale('+r/30+')',s+c(0,0,11,use('gold'),'stroke="#f19713" stroke-width="1.5"')+shine(-3,-4,4,2,-30))
}
