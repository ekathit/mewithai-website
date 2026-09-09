import {
  SCHEMA_VERSION,
  SIGNAL_LEVELS,
  SOURCE_RELIABILITY,
  OPPORTUNITY_TYPES,
  CONFIDENCE_LEVELS,
  DATA_ORIGINS,
  RESEARCH_REVIEW_STATUSES,
  PRODUCT_FAMILIES,
  CAPEX_PACKAGE_STATUSES,
  AFTERMARKET_POTENTIALS,
  INSTALLED_BASE_REVIEW_OUTCOMES,
  PRIVILEGE_FITS,
  COMMERCIAL_TRIGGERS,
  CONTACT_RELATIONSHIP_LEVELS,
  CONTACT_STATUSES,
  CONTACT_CONFIDENCE_LEVELS,
  RELATIONSHIP_ROUTES,
  monitoringDefaults,
  installedBaseDefaults,
  createProductFit,
  projectIntelligenceDefaults,
  projectContactDefaults,
  signalIntelligenceDefaults
} from '../shared/intelligence.js'

// Add only missing fields. Never turn old demo prose into verified facts or classifications.
export function upgradeStore(input) {
  if (![1, 2, 3, 4, SCHEMA_VERSION].includes(input.schemaVersion))
    throw new Error(`Unsupported Boring Boiler schema: ${input.schemaVersion}`)
  const data = structuredClone(input)
  data.schemaVersion = SCHEMA_VERSION
  data.monitoring ??= monitoringDefaults()
  data.monitoring.cadence_days ??= 7
  data.monitoring.last_successful_scan_at ??= null
  data.monitoring.next_scheduled_scan_at ??= null
  data.monitoring.source_states ??= []
  for (const source of data.monitoring.source_states)
    source.last_checked_at ??= null
  data.monitoring.quarterly_deep_review ??=
    monitoringDefaults().quarterly_deep_review
  data.myContacts ??= []
  for (const contact of data.myContacts) validateMyContact(contact)
  for (const company of data.companies) company.aliases ??= []
  for (const project of data.projects) {
    project.mock ??= data.mock === true
    project.dataOrigin ??= project.mock
      ? 'MOCK'
      : 'HISTORICAL_RESEARCH'
    project.researchReviewStatus ??= project.mock ? null : 'NEEDS_REVIEW'
    if (!DATA_ORIGINS.includes(project.dataOrigin))
      throw new Error(`Unsupported Boring Boiler data origin: ${project.dataOrigin}`)
    if (
      project.researchReviewStatus !== null &&
      !RESEARCH_REVIEW_STATUSES.includes(project.researchReviewStatus)
    )
      throw new Error(
        `Unsupported Boring Boiler research review status: ${project.researchReviewStatus}`
      )
    const defaults = projectIntelligenceDefaults(),
      existing = project.intelligence || {}
    project.intelligence = {
      ...defaults,
      ...existing,
      identity: { ...defaults.identity, ...existing.identity },
      lifecycle: { ...defaults.lifecycle, ...existing.lifecycle },
      installed_base: mergeInstalledBase(existing.installed_base),
      timing: { ...defaults.timing, ...existing.timing }
    }
    validateInstalledBase(project.intelligence.installed_base)
    for (const opportunity of project.intelligence.opportunities || []) {
      opportunity.product_family ??= null
      opportunity.lifecycle ??= 'PROJECT_CAPEX'
      opportunity.package_status ??= 'UNKNOWN'
      opportunity.active_capex_follow_up ??= ![
        'AWARDED',
        'SUPPLIER_COMMITTED',
        'COMMISSIONING_PENDING',
        'COMMISSIONED',
        'CLOSED_LOST'
      ].includes(opportunity.package_status)
      opportunity.awarded_supplier ??= null
      opportunity.epc_contractor ??= null
      opportunity.equipment_supplier ??= null
      opportunity.award_date ??= null
      opportunity.commissioning_schedule ??= null
      validateOpportunityExtension(opportunity)
    }
    project.contacts = {
      ...projectContactDefaults(),
      ...project.contacts
    }
    const reviewed = assessRelationshipRoute(data, project)
    if (!project.contacts.route_reviewed_at) {
      project.contacts.relationship_route = reviewed.relationship_route
      project.contacts.route_reason = reviewed.route_reason
    }
    project.last_meaningful_change_at ??=
      project.last_signal_date || project.updated_at || project.created_at || null
    if (!project.intelligence.installed_base.next_installed_base_review_at)
      scheduleInstalledBaseReview(project)
    if (!project.contacts.outreach_draft)
      project.contacts.outreach_draft = createDraftIfAppropriate(
        data,
        project,
        reviewed
      )
    validateProjectContacts(project.contacts)
  }
  for (const signal of data.signals) {
    signal.first_detected_at ??= signal.detected_at
    signal.last_updated_at ??= signal.detected_at
    signal.intelligence = {
      ...signalIntelligenceDefaults(),
      ...signal.intelligence
    }
  }
  return data
}

export function mergeInstalledBase(existing = {}) {
  const base = installedBaseDefaults(),
    existingFits = new Map(
      (existing.product_fits || []).map((fit) => [fit.product_family, fit])
    )
  const merged = {
    ...base,
    ...existing,
    equipment: Array.isArray(existing.equipment) ? existing.equipment : [],
    commercial_triggers: Array.isArray(existing.commercial_triggers)
      ? existing.commercial_triggers
      : [],
    product_fits: PRODUCT_FAMILIES.map((family) => ({
      ...createProductFit(family),
      ...(existingFits.get(family) || {})
    }))
  }
  const policy = installedBaseReviewPolicy(merged)
  merged.aftermarket_potential ??= policy.aftermarket_potential
  merged.review_interval_days ??= policy.review_interval_days
  merged.last_installed_base_review_at ??= null
  merged.next_installed_base_review_at ??= null
  merged.last_commercial_trigger ??= null
  merged.active_aftermarket_opportunity ??= false
  merged.last_review_outcome ??= null
  return merged
}

export function validateInstalledBase(installedBase) {
  if (!installedBase || typeof installedBase !== 'object')
    throw new Error('Invalid installed-base intelligence.')
  if (
    !Array.isArray(installedBase.equipment) ||
    !Array.isArray(installedBase.product_fits) ||
    !Array.isArray(installedBase.commercial_triggers)
  )
    throw new Error('Installed-base arrays are required.')
  const seen = new Set()
  for (const fit of installedBase.product_fits) {
    if (
      !fit ||
      !PRODUCT_FAMILIES.includes(fit.product_family) ||
      seen.has(fit.product_family) ||
      !PRIVILEGE_FITS.includes(fit.fit) ||
      (fit.confidence !== null && !CONFIDENCE_LEVELS.includes(fit.confidence)) ||
      !COMMERCIAL_TRIGGERS.includes(fit.commercial_trigger) ||
      !['WATCH', 'MAP_INSTALLED_BASE', 'QUALIFY', 'CONTACT_NOW', 'NONE'].includes(
        fit.recommended_timing
      ) ||
      !Array.isArray(fit.evidence_refs)
    )
      throw new Error('Invalid product-fit assessment.')
    seen.add(fit.product_family)
  }
  for (const family of PRODUCT_FAMILIES)
    if (!seen.has(family)) throw new Error(`Missing product family: ${family}`)
  if (!AFTERMARKET_POTENTIALS.includes(installedBase.aftermarket_potential))
    throw new Error('Invalid aftermarket potential.')
  if (![60, 90, 180].includes(installedBase.review_interval_days))
    throw new Error('Invalid installed-base review interval.')
  if (
    installedBase.last_review_outcome !== null &&
    !INSTALLED_BASE_REVIEW_OUTCOMES.includes(installedBase.last_review_outcome)
  )
    throw new Error('Invalid installed-base review outcome.')
}

export function installedBaseReviewPolicy(installedBase) {
  const aftermarketFamilies = [
    'ESP',
    'PRIVILEGE_AFTERMARKET',
    'MACKCHAIN',
    'JOYROLL',
    'DOUBLE_ARROW_BELT',
    'DRB_BELT',
    'QADRI'
  ]
  const fits = (installedBase.product_fits || []).filter((fit) =>
    aftermarketFamilies.includes(fit.product_family)
  )
  if (fits.some((fit) => fit.fit === 'HIGH'))
    return { aftermarket_potential: 'HIGH', review_interval_days: 60 }
  if (fits.some((fit) => fit.fit === 'MEDIUM'))
    return { aftermarket_potential: 'MEDIUM', review_interval_days: 90 }
  if (fits.some((fit) => fit.fit === 'LOW'))
    return { aftermarket_potential: 'LOW', review_interval_days: 180 }
  return { aftermarket_potential: 'UNKNOWN', review_interval_days: 180 }
}

export function scheduleInstalledBaseReview(project, now = new Date().toISOString()) {
  const installedBase = project.intelligence.installed_base
  const policy = installedBaseReviewPolicy(installedBase)
  installedBase.aftermarket_potential = policy.aftermarket_potential
  installedBase.review_interval_days = policy.review_interval_days
  const baseDate =
    installedBase.last_installed_base_review_at ||
    project.intelligence.lifecycle.commercial_operation_date ||
    project.last_meaningful_change_at ||
    now
  installedBase.next_installed_base_review_at = new Date(
    Date.parse(baseDate) + policy.review_interval_days * 86400000
  ).toISOString()
  return installedBase
}

export function applyInstalledBaseReviewResult(data, projectId, result, now = new Date().toISOString()) {
  const project = data.projects.find((p) => p.id === projectId)
  if (!project) throw new Error('Project not found.')
  const outcome = result?.outcome
  if (!INSTALLED_BASE_REVIEW_OUTCOMES.includes(outcome))
    throw new Error('Invalid installed-base review outcome.')
  const installedBase = project.intelligence.installed_base
  installedBase.last_installed_base_review_at = now
  installedBase.last_review_outcome = outcome
  if (outcome === 'NEW_COMMERCIAL_TRIGGER' || outcome === 'REACTIVATE') {
    installedBase.active_aftermarket_opportunity = true
    installedBase.last_commercial_trigger = result.commercial_trigger || 'UNKNOWN'
    project.intelligence.lifecycle.aftermarket_status =
      outcome === 'REACTIVATE'
        ? 'REPLACEMENT_OR_SPARES_OPPORTUNITY'
        : 'MAINTENANCE_WINDOW'
    project.last_meaningful_change_at = now
  }
  if (outcome === 'NEW_EQUIPMENT_EVIDENCE')
    project.intelligence.lifecycle.aftermarket_status = 'EQUIPMENT_IDENTIFIED'
  scheduleInstalledBaseReview(project, now)
  return data
}

export function validateOpportunityExtension(opportunity) {
  if (!CAPEX_PACKAGE_STATUSES.includes(opportunity.package_status))
    throw new Error('Invalid package status.')
  if (
    ['AWARDED', 'SUPPLIER_COMMITTED', 'COMMISSIONING_PENDING', 'COMMISSIONED', 'CLOSED_LOST'].includes(
      opportunity.package_status
    ) &&
    opportunity.active_capex_follow_up !== false
  )
    throw new Error('Awarded or committed CAPEX packages must stop active follow-up.')
  if (
    opportunity.product_family !== null &&
    !PRODUCT_FAMILIES.includes(opportunity.product_family)
  )
    throw new Error('Invalid opportunity product family.')
  if (
    opportunity.lifecycle &&
    !['PROJECT_CAPEX', 'INSTALLED_BASE_AFTERMARKET'].includes(
      opportunity.lifecycle
    )
  )
    throw new Error('Invalid opportunity lifecycle.')
}

export function assessRelationshipRoute(data, project) {
  const responsible = project.contacts?.responsible_person || null,
    myContacts = (project.contacts?.my_contact_ids || [])
      .map((id) => data.myContacts.find((c) => c.id === id))
      .filter((contact) => contact && contact.company_id === project.company_id)
  if (
    responsible &&
    responsible.my_contact_id &&
    myContacts.some((contact) => contact.id === responsible.my_contact_id)
  )
    return {
      relationship_route: 'DIRECT_CONTACT',
      route_reason:
        'Project Responsible Person เป็นคนเดียวกับ My Contact ของ Ekathit'
    }
  if (responsible && myContacts.length)
    return {
      relationship_route: 'CONTACT_MY_CONTACT_FIRST',
      route_reason:
        'พบ Project Responsible Person และมี My Contact ในบริษัท ควรเริ่มจากคนที่รู้จักเพื่อเข้าใจเส้นทาง'
    }
  if (responsible)
    return {
      relationship_route: 'DIRECT_OR_COLD_APPROACH',
      route_reason:
        'พบ Project Responsible Person แต่ยังไม่มี My Contact ของ Ekathit ในบริษัท'
    }
  if (myContacts.length)
    return {
      relationship_route: 'CONTACT_MY_CONTACT',
      route_reason:
        'ยังไม่พบ Project Responsible Person แต่มี My Contact ที่ช่วยถามเส้นทางโครงการได้'
    }
  return {
    relationship_route: 'RESEARCH_CONTACT_PATH',
    route_reason:
      'ยังไม่พบ Project Responsible Person หรือ My Contact จากข้อมูลที่เชื่อถือได้'
  }
}

export function createDraftIfAppropriate(data, project, route) {
  const timing = project.intelligence?.timing || {},
    shouldDraft =
      project.stage === 'CONTACT_NOW' ||
      timing.contact_appropriate === true ||
      ['FOLLOW_UP', 'INTRODUCE'].includes(timing.action)
  if (!shouldDraft) return null
  const company = data.companies.find((c) => c.id === project.company_id),
    latest = data.signals
      .filter((s) => s.project_id === project.id)
      .sort((a, b) =>
        (b.published_date || b.detected_at).localeCompare(
          a.published_date || a.detected_at
        )
      )[0]
  const routeText = {
    DIRECT_CONTACT: 'ติดต่อผู้รับผิดชอบโครงการโดยตรง',
    CONTACT_MY_CONTACT_FIRST: 'เริ่มจากคนที่รู้จักเพื่อขอ context หรือ introduction',
    DIRECT_OR_COLD_APPROACH: 'ติดต่อแบบ direct/cold approach อย่างสุภาพ',
    CONTACT_MY_CONTACT: 'ถามคนที่รู้จักว่าใครดูแล project นี้',
    RESEARCH_CONTACT_PATH: 'หา contact path ก่อน ยังไม่ควรส่งข้อความทันที',
    NONE: 'ยังไม่ต้องติดต่อ'
  }[route.relationship_route]
  return {
    channel: 'SHORT_MESSAGE',
    language: 'TH',
    recipient_contact_id: null,
    recipient_role:
      project.contacts?.responsible_person?.role || 'ผู้เกี่ยวข้องกับโครงการ',
    body: `พอดีผมเห็นความเคลื่อนไหวเกี่ยวกับ ${project.project_name} ของ ${company?.name || 'บริษัท'} เลยนึกถึงพี่ครับ จากข้อมูลที่เห็นตอนนี้อาจเกี่ยวข้องกับ Steam / Boiler / ESP แต่ยังมีหลายส่วนที่ต้องขอ qualify เพิ่ม ไม่ทราบว่าช่วงนี้พอมีเวลาคุยกันสั้นๆ ไหมครับ`,
    evidence_signal_ids: latest ? [latest.id] : [],
    route: route.relationship_route,
    route_note: routeText,
    sent: false,
    created_at: new Date().toISOString()
  }
}

export function validateMyContact(contact) {
  if (
    !contact ||
    typeof contact.id !== 'string' ||
    !contact.id.trim() ||
    typeof contact.company_id !== 'string' ||
    !contact.company_id.trim() ||
    typeof contact.name !== 'string' ||
    !contact.name.trim() ||
    !CONTACT_RELATIONSHIP_LEVELS.includes(contact.relationship_level) ||
    !CONTACT_STATUSES.includes(contact.status)
  )
    throw new Error('Invalid My Contact record.')
}

export function validateProjectContacts(contacts) {
  if (!contacts || typeof contacts !== 'object' || Array.isArray(contacts))
    throw new Error('Invalid project contact intelligence.')
  if (!Array.isArray(contacts.my_contact_ids))
    throw new Error('Project My Contacts must be an array.')
  if (!RELATIONSHIP_ROUTES.includes(contacts.relationship_route))
    throw new Error('Invalid relationship route.')
  if (contacts.responsible_person !== null) {
    const person = contacts.responsible_person
    if (
      typeof person.name !== 'string' ||
      !person.name.trim() ||
      typeof person.role !== 'string' ||
      !person.role.trim() ||
      !CONTACT_CONFIDENCE_LEVELS.includes(person.confidence)
    )
      throw new Error('Invalid project responsible person.')
    if (person.email && typeof person.email !== 'string')
      throw new Error('Invalid responsible person email.')
    if (person.phone && typeof person.phone !== 'string')
      throw new Error('Invalid responsible person phone.')
    if (
      typeof person.source_title !== 'string' ||
      !person.source_title.trim() ||
      typeof person.source_url !== 'string' ||
      !/^https?:\/\//i.test(person.source_url)
    )
      throw new Error('Project responsible person needs source provenance.')
  }
  if (contacts.outreach_draft !== null) {
    const draft = contacts.outreach_draft
    if (
      typeof draft.body !== 'string' ||
      !draft.body.trim() ||
      draft.sent === true
    )
      throw new Error('Outreach drafts must be unsent draft text.')
  }
}

export function prepareSignalIntelligence(value = {}) {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error('Invalid signal intelligence.')
  const i = { ...signalIntelligenceDefaults(), ...structuredClone(value) }
  if (i.signal_level !== null && !SIGNAL_LEVELS.includes(i.signal_level))
    throw new Error('Invalid signal level; project stage is a separate field.')
  if (!SOURCE_RELIABILITY.includes(i.source_reliability))
    throw new Error('Invalid source reliability.')
  if (i.material_change !== null && typeof i.material_change !== 'boolean')
    throw new Error('Material change must be true, false or unknown.')
  if (i.event_date !== null && !Number.isFinite(Date.parse(i.event_date)))
    throw new Error('Invalid event date.')
  if (!Array.isArray(i.facts) || !Array.isArray(i.inferences))
    throw new Error('Facts and inferences must be separate arrays.')
  const ids = new Set()
  for (const f of i.facts) {
    if (
      !f ||
      typeof f.id !== 'string' ||
      !f.id.trim() ||
      ids.has(f.id) ||
      typeof f.field !== 'string' ||
      !f.field.trim() ||
      typeof f.raw_value !== 'string' ||
      !f.raw_value.trim() ||
      typeof f.locator !== 'string' ||
      !f.locator.trim()
    )
      throw new Error(
        'Each fact needs a unique id, field, original value and source locator.'
      )
    ids.add(f.id)
  }
  for (const inference of i.inferences) {
    if (!inference) throw new Error('Each inference needs a supported type.')
    if (!OPPORTUNITY_TYPES.includes(inference.opportunity_type))
      throw new Error('Each inference needs a supported opportunity type.')
    if (
      inference.product_family !== null &&
      inference.product_family !== undefined &&
      !PRODUCT_FAMILIES.includes(inference.product_family)
    )
      throw new Error('Each inference needs a supported product family.')
    if (
      !CONFIDENCE_LEVELS.includes(inference.confidence) ||
      typeof inference.rationale !== 'string' ||
      !inference.rationale.trim() ||
      !Array.isArray(inference.fact_ids) ||
      !inference.fact_ids.length ||
      inference.fact_ids.some((id) => !ids.has(id)) ||
      !Array.isArray(inference.unknowns)
    )
      throw new Error(
        'Each inference needs a supported type, confidence, rationale, linked facts and unknowns.'
      )
  }
  return i
}
