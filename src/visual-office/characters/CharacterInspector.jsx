import { useEffect } from 'react'
import { StoreNav } from '../../store'
import { mayCharacterBible } from './may/mayCharacterBible'
import { mayCharacterTestPrompts } from './may/mayCharacterTests'
import { mayEdgeCaseTests } from './may/mayEdgeCaseTests'
import { mayPastCanonTests } from './may/mayPastCanonTests'
import { mayPastCareerTests } from './may/mayPastCareerTests'
import { mayCurrentLifeTests } from './may/mayCurrentLifeTests'
import { mayClosingReflexRules } from './may/mayClosingReflex'
import { mayClosingReflexTests } from './may/mayClosingReflexTests'
import { maySupportGateRules } from './may/maySupportGate'
import { maySupportGateTests } from './may/maySupportGateTests'
import { getMayDailyState } from './may/mayDailyState'
import { getMayBoundaryState, mayBoundaryRules } from './may/mayBoundaryState'

const sectionOrder = [
  'identity',
  'personality',
  'core_personality',
  'response_behavior',
  'values_and_motivations',
  'fears',
  'worries',
  'dislikes',
  'boundaries',
  'activities',
  'idle_behavior',
  'provisionalTraits',
  'life_layer',
  'human_layer_ii',
  'life_content_iii',
  'anti_ai_human_response',
  'retrieval_architecture',
  'risk_profile',
  'lifestyle',
  'interests',
  'knowledge',
  'referral_rules',
  'speech',
  'relationships',
  'naming',
  'routine',
  'ambientThoughts',
  'memory',
  'current_state_template',
  'daily_reality',
  'past',
  'current_life',
  'boundary_enforcement',
  'development',
  'actions',
  'visual',
  'reasoning_contract',
]

const humanize = (key) => key.replaceAll('_', ' ')

function InspectorValue({ value, depth = 0 }) {
  if (value === null || value === undefined) return <span className="unknown-value">UNKNOWN</span>
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return <span>{String(value)}</span>

  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="unknown-value">EMPTY</span>
    return <ul className="inspector-list">
      {value.map((item, index) => <li key={index}><InspectorValue value={item} depth={depth + 1} /></li>)}
    </ul>
  }

  if (typeof value === 'object') {
    const isUnknown = value.status === 'UNKNOWN' || value.provenance === 'UNKNOWN' || value.value === null && value.confidence === 'UNKNOWN'
    const label = value.status || value.provenance
    if (Object.keys(value).length === 0) return <span className="unknown-value">EMPTY</span>
    return <div className={`inspector-object depth-${Math.min(depth, 3)} ${isUnknown ? 'unknown-object' : ''}`}>
      {label && <span className={`inspector-label inspector-label-${String(label).toLowerCase()}`}>{label}</span>}
      {Object.entries(value).map(([key, item]) => <div className="inspector-field" key={key}>
        <span className="inspector-key">{humanize(key)}</span>
        <div className="inspector-value"><InspectorValue value={item} depth={depth + 1} /></div>
      </div>)}
    </div>
  }

  return <span>{String(value)}</span>
}

function InspectorSection({ title, data }) {
  return <section className="character-inspector-section">
    <h2>{humanize(title)}</h2>
    <InspectorValue value={data} />
  </section>
}

export function MayCharacterInspectorPage({ language, setLanguage, cartQuantity }) {
  const isThai = language === 'th'

  useEffect(() => {
    document.documentElement.lang = language
    document.title = 'DEV May Character Bible — MeWithAI'
  }, [language])

  if (!import.meta.env.DEV) return null
  const dailyState = getMayDailyState()
  const boundaryState = getMayBoundaryState()

  return <>
    <StoreNav language={language} setLanguage={setLanguage} cartQuantity={cartQuantity} />
    <main className="character-inspector-page">
      <section className="character-inspector-hero">
        <p className="eyebrow">DEV ONLY CHARACTER INSPECTOR</p>
        <h1>{isThai ? 'May Character Bible' : 'May Character Bible'}</h1>
        <p>{isThai ? 'พื้นที่ตรวจโครงสร้างตัวละคร May โดยไม่แก้ Office UI และไม่ต่อ LLM' : 'A structured data inspector for May. No LLM calls, no office UI editing.'}</p>
        <div className="inspector-dev-warning">UNKNOWN fields are intentionally visible.</div>
      </section>

      <section className="character-inspector-summary">
        <div>
          <span>Character</span>
          <strong>{mayCharacterBible.identity.display_name.en.value} / {mayCharacterBible.identity.display_name.th.value}</strong>
        </div>
        <div>
          <span>Age</span>
          <strong>{mayCharacterBible.identity.age.value}</strong>
        </div>
        <div>
          <span>Visual ID</span>
          <strong>{mayCharacterBible.visualCharacterId}</strong>
        </div>
        <div>
          <span>Schema</span>
          <strong>{mayCharacterBible.schema_version}</strong>
        </div>
      </section>

      <div className="character-inspector-grid">
        {sectionOrder.map((key) => <InspectorSection key={key} title={key} data={mayCharacterBible[key]} />)}
        <InspectorSection title="today's persisted daily state" data={dailyState} />
        <InspectorSection title="May boundary state (anonymous visitor)" data={{ ...boundaryState, rules: mayBoundaryRules }} />
        <section className="character-inspector-section">
          <h2>static test prompts</h2>
          <InspectorValue value={mayCharacterTestPrompts} />
        </section>
        <section className="character-inspector-section">
          <h2>edge case / adversarial humanness tests</h2>
          <InspectorValue value={mayEdgeCaseTests} />
        </section>
        <section className="character-inspector-section">
          <h2>past canon tests</h2>
          <InspectorValue value={mayPastCanonTests} />
        </section>
        <section className="character-inspector-section">
          <h2>past canon v0.2 career tests</h2>
          <InspectorValue value={mayPastCareerTests} />
        </section>
        <section className="character-inspector-section">
          <h2>current life canon tests</h2>
          <InspectorValue value={mayCurrentLifeTests} />
        </section>
        <InspectorSection title="anti-assistant closing inspector rules" data={mayClosingReflexRules} />
        <section className="character-inspector-section">
          <h2>anti-assistant closing tests</h2>
          <InspectorValue value={mayClosingReflexTests} />
        </section>
        <InspectorSection title="anti-supportive-ai inspector rules" data={maySupportGateRules} />
        <section className="character-inspector-section">
          <h2>anti-supportive-ai tests</h2>
          <InspectorValue value={maySupportGateTests} />
        </section>
      </div>
    </main>
  </>
}
