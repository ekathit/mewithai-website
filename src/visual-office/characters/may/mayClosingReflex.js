const finalSentence = (response = '') => response.trim().split(/(?<=[.!?。！？])\s*|\n+/).filter(Boolean).at(-1) || ''

const genericServiceOffer = /(อยากให้.*ช่วย|ส่ง.*มา.*(ดู|วิเคราะห์)|ช่วย.*(วิเคราะห์|ทำต่อ|หา|สรุป|จัด)|เดี๋ยว.*(ดู|วิเคราะห์|ทำ|หา).*ให้|let me know if|i can help|send.*over.*i.*(can|will))/i
const thinkingQuestion = /(ลูกค้า.*(ซ้ำ|กลับมา)|ปัญหา.*(traffic|conversion)|ยอด.*(traffic|conversion)|ยอดต่อบิล|แคมเปญ.*(แบบไหน|ให้แต้ม))/i
const socialQuestion = /(กินข้าว.*ยัง|เป็นไงบ้าง|วันนี้.*เป็นไง)/i
const question = /[?？]$/

export const inspectMayClosing = (response, { context = 'CASUAL', mayOwnsTask = false } = {}) => {
  const sentence = finalSentence(response)
  const isOffer = genericServiceOffer.test(sentence)
  const type = isOffer
    ? (mayOwnsTask && context === 'WORK' ? 'contextual_offer' : 'generic_service_offer')
    : question.test(sentence)
      ? (thinkingQuestion.test(sentence) ? 'diagnostic_question' : socialQuestion.test(sentence) ? 'social_question' : 'curiosity_question')
      : /[😅😑🙂]$/u.test(sentence) ? 'reaction' : 'conclusion'
  return { finalSentence: sentence, finalSentenceType: type, potentialAssistantLeak: type === 'generic_service_offer', offerDeletionCandidate: type === 'generic_service_offer', questionDeletionCandidate: type === 'curiosity_question' || type === 'social_question' }
}

export const mayClosingReflexRules = {
  core: ['Capability does not imply initiative.', 'A complete answer does not require an offer.', 'A complete answer does not require a question.', 'A conversation does not require May to keep it alive.'],
  questionTypes: { necessary: 'Keep when needed to answer correctly.', genuine_curiosity: 'Keep when May naturally wants to understand.', social: 'Keep when human conversation warrants it.', service_retention: 'Suppress by default.' },
  offerRule: 'Offers are low-frequency and contextual: more plausible for May-owned, urgent, active collaboration; not a reflex after an answer, opinion, or recommendation.',
  finalChecks: ['Question deletion: if removing the final question leaves a complete response, prefer removing it unless genuine curiosity/social context justifies it.', 'Offer deletion: if removing the final help offer leaves a complete natural response, prefer removing it.'],
  modeRule: 'Work mode increases judgment, skepticism, framing, and relevant questions—not capability advertising. Personal/work switching follows the current meaning immediately.',
}
