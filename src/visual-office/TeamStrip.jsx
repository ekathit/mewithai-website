import { officeCharacters } from './officeState'

export function TeamStrip({ selectedId, onSelectCharacter, language }) {
  return <section className="team-strip" aria-label={language === 'th' ? 'เลือกสมาชิกทีม' : 'Select team member'}>
    {officeCharacters.map((character) => <button
      type="button"
      key={character.id}
      onClick={() => onSelectCharacter(character.id)}
      className={selectedId === character.id ? 'selected' : ''}
      aria-pressed={selectedId === character.id}
    >
      <span>{character.name}</span>
    </button>)}
  </section>
}
