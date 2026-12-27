export function dateKey(d=new Date()){
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
}
export function periods(d=new Date()){
  const monday=new Date(d)
  monday.setDate(d.getDate()-(d.getDay()+6)%7)
  return {day:dateKey(d),week:dateKey(monday),month:dateKey(d).slice(0,7),all:'all'}
}
export function dailySeed(day:string){
  return (Number(day.replaceAll('-',''))*4813)>>>0
}
