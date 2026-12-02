import { OfficeCharacterSprite } from './OfficeCharacterSprite'
import { workstationSlots } from './officeState'

const statusLabel = {
  en: { available: 'AVAILABLE', working: 'WORKING', coffee: 'COFFEE BREAK', meeting: 'MEETING', break: 'BREAK', away: 'AWAY', offline: 'OFFLINE' },
  th: { available: 'พร้อม', working: 'ทำงานอยู่', coffee: 'พักดื่มกาแฟ', meeting: 'ประชุม', break: 'พัก', away: 'ไม่อยู่', offline: 'ออฟไลน์' },
}

export function CharacterAvatar({ character, language, selected, onSelect, characterStyle = 'current' }) {
  const look = character.appearance || {}
  const isSeated = workstationSlots.includes(character.slot)
  if (!character.visible) return null
  return <button
    type="button"
    className={`office-character desk-${character.desk} character-${character.id} ${isSeated ? 'is-seated' : 'is-standing'} ${selected ? 'selected' : ''}`}
    style={{
      left: `${character.x}%`,
      top: `${character.y}%`,
      '--hair-tone': look.hairTone,
      '--clothing-tone': look.clothingTone,
    }}
    onClick={() => onSelect(character.id)}
    aria-pressed={selected}
    aria-label={`${character.name}, ${character.role[language]}`}
    data-character-style={characterStyle}
  >
    <OfficeCharacterSprite character={character} state={isSeated ? 'sitting' : 'idle'} direction={character.direction || 'down'} />
    <span className="avatar-name">{character.name}</span>
    <span className="avatar-popover" aria-hidden="true">
      <strong>{character.name.toUpperCase()}</strong>
      <em>{character.role[language]}</em>
      <b>{statusLabel[language][character.status]}</b>
    </span>
  </button>
}
