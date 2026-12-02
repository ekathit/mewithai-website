export const reiBlinkTimeline = [
 { state:'open', duration:0 },
 { state:'half', duration:90 },
 { state:'closed', duration:100 },
 { state:'half', duration:90 },
 { state:'open', duration:0 },
]
export const nextReiBlinkDelay = (random = Math.random) => 4000 + Math.round(random() * 3000)
export function createReiBlinkPlayer({ showFrame, schedule = setTimeout, cancel = clearTimeout, random = Math.random }) {
 let timer = null, running = false, destroyed = false
 const wait = () => { timer = schedule(() => frame(0), nextReiBlinkDelay(random)) }
 const frame = index => {
  if (!running || destroyed) return
  if (index === reiBlinkTimeline.length) { wait(); return }
  const entry = reiBlinkTimeline[index]
  showFrame(entry.state)
  timer = schedule(() => frame(index + 1), entry.duration)
 }
 const pause = () => { running = false; cancel(timer); timer = null; showFrame('open') }
 return {
  resume() { if (!running && !destroyed) { running = true; wait() } },
  pause,
  destroy() { pause(); destroyed = true },
 }
}
