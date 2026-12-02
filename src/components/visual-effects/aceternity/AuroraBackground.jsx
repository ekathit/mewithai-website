// Adapted from Aceternity UI Aurora Background (Aceternity License).
// Tailwind utilities become scoped CSS; the decorative layer does not add a second <main>.
export function AuroraBackground({ className = '', style, running = false }) {
 return <div className={`mwe-aurora ${className}`} style={style} data-running={running} aria-hidden="true"><div className="mwe-aurora-waves" /></div>
}
