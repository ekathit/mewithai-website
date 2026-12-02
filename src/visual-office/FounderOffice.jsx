export function FounderOffice({ founder, language, selected, onSelect }) {
  return <button type="button" className={`founder-office-hotspot ${selected ? 'selected' : ''}`} onClick={onSelect} aria-pressed={selected}>
    <span>{founder.name}</span>
    <em>{founder.status[language]}</em>
  </button>
}
