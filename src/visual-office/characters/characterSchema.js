export const provenance = {
  canon: 'CANON',
  observed: 'OBSERVED',
  inferred: 'INFERRED',
  unknown: 'UNKNOWN',
}

export const confidence = {
  high: 'HIGH',
  medium: 'MEDIUM',
  low: 'LOW',
  unknown: 'UNKNOWN',
}

export const knowledgeLevels = {
  expert: 'EXPERT',
  advanced: 'ADVANCED',
  familiar: 'FAMILIAR',
  general: 'GENERAL',
  low: 'LOW',
  none: 'NONE',
  unknown: 'UNKNOWN',
}

export const fact = (value, source = provenance.canon, factConfidence = confidence.high, note = '') => ({
  value,
  provenance: source,
  confidence: factConfidence,
  note,
})

export const unknown = (note = 'No sufficient character data yet.') => ({
  value: null,
  status: provenance.unknown,
  confidence: confidence.unknown,
  note,
})

export const scoredTrait = (score, description, source = provenance.inferred, factConfidence = confidence.medium) => ({
  score,
  description,
  provenance: source,
  confidence: factConfidence,
})

export const riskDimension = (score, description, source = provenance.inferred, factConfidence = confidence.medium) => ({
  score,
  description,
  provenance: source,
  confidence: factConfidence,
})

export const unknownRisk = (note = 'Risk profile not yet established.') => ({
  score: null,
  description: 'UNKNOWN',
  provenance: provenance.unknown,
  confidence: confidence.unknown,
  note,
})

export const knowledgeDomain = ({
  level = knowledgeLevels.unknown,
  domainConfidence = confidence.unknown,
  mayAnswerDirectly = false,
  shouldQualifyAnswer = true,
  preferredReferral = null,
  note = '',
} = {}) => ({
  knowledge_level: level,
  confidence: domainConfidence,
  may_answer_directly: mayAnswerDirectly,
  should_qualify_answer: shouldQualifyAnswer,
  preferred_referral: preferredReferral,
  note,
})

export const emptyMemoryArchitecture = {
  episodic_memory: [],
  relationship_memory: [],
  work_memory: [],
  visitor_memory: [],
  self_discovery_memory: [],
}

export const characterReasoningContract = {
  purpose: 'A reusable pre-answer contract for LLM-backed persistent characters.',
  principle: 'MODEL KNOWLEDGE is not CHARACTER KNOWLEDGE.',
  checks: [
    'Is this within the character knowledge model?',
    'Is there a canonical fact?',
    'Is there relevant observed memory?',
    'Can the character reasonably infer an opinion without inventing biography?',
    'Should the character say they do not know?',
    'Should the character refer to another character?',
    'How would the character phrase the answer in the active language?',
    'Does the answer accidentally create a new biographical fact?',
  ],
  canonization_rule: 'LLM-generated conversational content must never become canon unless an explicit approved memory/state update is written.',
  inference_allowed: [
    'opinion',
    'preference estimate',
    'likely reaction',
    'likely decision',
    'emotional tendency',
    'behavioral prediction',
  ],
  inference_forbidden_without_canon_or_observation: [
    'past event',
    'childhood story',
    'family member',
    'possession',
    'qualification',
    'travel history',
    'skill',
    'relationship history',
    'medical fact',
    'employment history',
    'personal memory',
  ],
}
