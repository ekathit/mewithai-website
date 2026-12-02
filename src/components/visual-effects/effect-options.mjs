const bounded = (value, fallback, min, max) => Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback
export function effectOptions({ intensity = 1, opacity = 0.5, blur = 18, speed = 40, cyan = 'var(--mwa-mint, #84f3e2)', purple = 'var(--mwa-purple, #8a6fac)', animated = true } = {}) {
 return { '--mwe-intensity': bounded(intensity,1,0,1.5), '--mwe-opacity': bounded(opacity,.5,0,1), '--mwe-blur': `${bounded(blur,18,0,60)}px`, '--mwe-speed': `${bounded(speed,40,8,120)}s`, '--mwe-cyan': cyan, '--mwe-purple': purple, '--mwe-play': animated ? 'running' : 'paused' }
}
export function glowPosition({ left, top, width, height }, x, y, inactiveZone = .15, proximity = 20) {
 const center = [left + width*.5, top + height*.5]
 const distance = Math.hypot(x-center[0],y-center[1])
 const active = width>0 && height>0 && distance >= .5*Math.min(width,height)*inactiveZone && x>=left-proximity && x<=left+width+proximity && y>=top-proximity && y<=top+height+proximity
 return { active, angle: (180*Math.atan2(y-center[1],x-center[0]))/Math.PI+90 }
}

export function nearestAngle(current, target) { return current + ((target-current+540)%360+360)%360-180 }
