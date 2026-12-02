import { founderOffice, officeCharacters } from './officeState'

const statusLabel = {
  en: { available: 'AVAILABLE', working: 'WORKING', coffee: 'COFFEE BREAK', meeting: 'MEETING', break: 'BREAK', away: 'AWAY FROM OFFICE', offline: 'OFFLINE' },
  th: { available: 'พร้อม', working: 'ทำงานอยู่', coffee: 'พักดื่มกาแฟ', meeting: 'กำลังประชุม', break: 'พัก', away: 'ไม่อยู่ในออฟฟิศ', offline: 'ออฟไลน์' },
}

export function CharacterDock({ selectedId, characters = officeCharacters, language }) {
  if (selectedId === 'founder') {
    return <section className="character-dock founder-dock" aria-live="polite">
      <div>
        <p className="eyebrow">{founderOffice.status[language]}</p>
        <h2>{founderOffice.name}</h2>
        <p>{founderOffice.role[language]}</p>
      </div>
      <nav aria-label={language === 'th' ? 'Founder navigation' : 'Founder navigation'}>
        {founderOffice.links.map((link) => <a key={link.href} href={link.href}>{link.label[language]} ↗</a>)}
      </nav>
    </section>
  }

  const character = characters.find((item) => item.id === selectedId) || officeCharacters.find((item) => item.id === selectedId)

  if (!character) {
    return <section className="character-dock empty-dock" aria-live="polite">
      <p>{language === 'th' ? 'เลือกคนในทีมเพื่อดูรายละเอียด' : 'Choose someone from the team.'}</p>
    </section>
  }

  return <section className="character-dock" aria-live="polite">
    <div className="dock-identity">
      <p className="eyebrow">{character.name.toUpperCase()}, {character.age}</p>
      <h2>{character.role[language]}</h2>
      <p>{character.description[language]}</p>
    </div>
    <div className="dock-capability">
      <p><span className={`status-dot status-${character.status}`} /> {statusLabel[language][character.status]}</p>
      <p>{character.capability[language]}</p>
      <button type="button" disabled>{language === 'th' ? `คุยกับ ${character.name} — Coming soon` : `Talk to ${character.name} — Coming soon`}</button>
    </div>
  </section>
}
