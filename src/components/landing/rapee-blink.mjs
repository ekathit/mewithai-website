export const blinkTimeline = [
 { state:'open', duration:45 }, { state:'half', duration:45 },
 { state:'closed', duration:60 }, { state:'half', duration:45 }, { state:'open', duration:45 },
]
export const nextBlinkDelay = (random = Math.random) => 4000 + Math.round(random() * 4000)
export function createBlinkPlayer({ showFrame, schedule = setTimeout, cancel = clearTimeout, random = Math.random }) {
 let timer = null, running = false
 const wait = () => { timer = schedule(() => frame(0), nextBlinkDelay(random)) }
 const frame = index => {
  if (!running) return
  if (index === blinkTimeline.length) { wait(); return }
  const entry = blinkTimeline[index]
  showFrame(entry.state)
  timer = schedule(() => frame(index + 1), entry.duration)
 }
 const pause = () => { running = false; cancel(timer); timer = null; showFrame('open') }
 return {
  resume() { if (!running) { running = true; wait() } },
  pause,
  destroy: pause,
 }
}
