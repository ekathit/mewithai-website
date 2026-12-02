import './portrait-crop.css'

export function PortraitCrop({ profile, className = '', onError }) {
  const crop = profile.portraitCrop
  return <div className={`mwa-person-portrait ${className}`} style={{ '--portrait-scale': `${crop.scale}%`, '--portrait-left': `${crop.left}%`, '--portrait-top': `${crop.top}%` }}>
    <img src={profile.image} srcSet={`${profile.imageSmall} 360w, ${profile.image} 720w`}
      sizes="(max-width:600px) 340px, (max-width:850px) 38vw, 23vw"
      width={profile.imageSize[0]} height={profile.imageSize[1]} alt={`${profile.name} — AI team member`} loading="lazy" decoding="async" onError={onError} />
  </div>
}
