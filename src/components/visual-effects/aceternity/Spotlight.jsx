import { useId } from 'react'
// Original Aceternity Spotlight ellipse/filter geometry; IDs are instance-safe.
export function Spotlight({ className = '', fill = 'var(--mwe-cyan)', blur = 151, style }) {
 const filter = useId().replace(/:/g,'')
 return <svg className={`mwe-spotlight ${className}`} style={style} aria-hidden="true" focusable="false" viewBox="0 0 3787 2842" fill="none">
  <g filter={`url(#${filter})`}><ellipse cx="1924.71" cy="273.501" rx="1924.71" ry="273.501" transform="matrix(-0.822377 -0.568943 -0.568943 0.822377 3631.88 2291.09)" fill={fill} fillOpacity="0.21" /></g>
  <defs><filter id={filter} x="0.860352" y="0.838989" width="3785.16" height="2840.26" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB"><feFlood floodOpacity="0" result="BackgroundImageFix"/><feBlend mode="normal" in="SourceGraphic" in2="BackgroundImageFix" result="shape"/><feGaussianBlur stdDeviation={blur} result="effect1_foregroundBlur_1065_8"/></filter></defs>
 </svg>
}
