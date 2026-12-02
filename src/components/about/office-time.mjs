const bangkokClock = new Intl.DateTimeFormat('en-GB', {
 timeZone:'Asia/Bangkok', hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23',
})
function clockParts(date) {
 const parts=Object.fromEntries(bangkokClock.formatToParts(date).map(part=>[part.type,part.value]))
 return {hour:Number(parts.hour),minute:Number(parts.minute),second:Number(parts.second)}
}
export function officeTheme(date=new Date()) {
 const {hour}=clockParts(date)
 return hour>=6&&hour<18?'morning':'evening'
}
export function millisecondsUntilOfficeChange(date=new Date()) {
 const {hour,minute,second}=clockParts(date)
 const nextHour=hour<6?6:hour<18?18:30
 return (nextHour-hour)*3600000-minute*60000-second*1000-date.getUTCMilliseconds()
}
