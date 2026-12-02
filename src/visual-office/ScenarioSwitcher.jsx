import { officeScenarios } from './officeState'

export function ScenarioSwitcher({ scenario, setScenario, characterStyle, setCharacterStyle, language }) {
  return <section className="scenario-switcher" aria-label={language === 'th' ? 'เปลี่ยนสถานะออฟฟิศ' : 'Change office scenario'}>
    <div className="scenario-control">
      <span>{language === 'th' ? 'Demo state' : 'Demo state'}</span>
      <div>
        {Object.entries(officeScenarios).map(([key, item]) => <button
          key={key}
          type="button"
          className={scenario === key ? 'selected' : ''}
          onClick={() => setScenario(key)}
        >
          {item.label[language]}
        </button>)}
      </div>
    </div>
    <div className="scenario-control character-style-control">
      <span>{language === 'th' ? 'Character style' : 'Character style'}</span>
      <div>
        <button type="button" className={characterStyle === 'current' ? 'selected' : ''} onClick={() => setCharacterStyle('current')}>Current</button>
        <button type="button" className={characterStyle === 'pixel' ? 'selected' : ''} onClick={() => setCharacterStyle('pixel')}>Pixel Test</button>
      </div>
      {characterStyle === 'pixel' ? <strong className="pixel-active-label">PIXEL TEST ACTIVE</strong> : null}
    </div>
  </section>
}
