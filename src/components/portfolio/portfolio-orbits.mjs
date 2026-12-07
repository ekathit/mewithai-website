// Right-to-left paths pass through the actual subtitle position after layout.
export function portfolioOrbitPaths({x,y,width,height}) {
 const right=width+90,left=-90
 const bend=Math.min(130,height*.2)
 return [
  `M${right} ${y-bend} C${width*.78} ${y+bend} ${x+width*.16} ${y-bend*.65} ${x} ${y} C${x*.55} ${y+bend*.7} ${x*.2} ${y-bend*.5} ${left} ${y+bend*.4}`,
  `M${right} ${y+bend*1.25} C${width*.7} ${y-bend*1.5} ${x+width*.22} ${y+bend} ${x} ${y+8} C${x*.65} ${y-bend*.5} ${x*.25} ${y+bend} ${left} ${y-bend*.6}`,
 ]
}
