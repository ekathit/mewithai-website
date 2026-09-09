// Data contracts only. Classification, project matching and monitoring are not implemented.
export const INTELLIGENCE_SPEC_VERSION = '1.0'
export const SCHEMA_VERSION = 5
export const STAGES = [
  'WATCHING',
  'DEVELOPING',
  'CONTACT_NOW',
  'PROCUREMENT',
  'WON',
  'LOST',
  'DORMANT'
]
export const RELATIONSHIPS = ['NONE', 'CONTACTED', 'VISITED', 'ACTIVE']
export const CAPEX_PACKAGE_STATUSES = [
  'PROCUREMENT_OPEN',
  'AWARDED',
  'SUPPLIER_COMMITTED',
  'COMMISSIONING_PENDING',
  'COMMISSIONED',
  'CLOSED_LOST',
  'UNKNOWN'
]
export const AFTERMARKET_POTENTIALS = ['HIGH', 'MEDIUM', 'LOW', 'UNKNOWN']
export const INSTALLED_BASE_REVIEW_OUTCOMES = [
  'NO_CHANGE',
  'NEW_EQUIPMENT_EVIDENCE',
  'NEW_COMMERCIAL_TRIGGER',
  'CONTACT_PATH_IMPROVED',
  'REACTIVATE'
]
export const PROJECT_LIFECYCLE_STATUSES = [
  'WATCHING',
  'DEVELOPING',
  'CONTACT_WINDOW',
  'PROCUREMENT',
  'PROJECT_COMPLETED',
  'ON_HOLD',
  'CANCELLED',
  'UNKNOWN'
]
export const AFTERMARKET_STATUSES = [
  'PLANT_OPERATING',
  'EQUIPMENT_IDENTIFIED',
  'MAINTENANCE_WINDOW',
  'REPLACEMENT_OR_SPARES_OPPORTUNITY',
  'SHUTDOWN_OR_PROCUREMENT',
  'REPEAT',
  'WATCHING',
  'UNKNOWN'
]
export const PRODUCT_FAMILIES = [
  'BOILER_NEW',
  'ESP',
  'PRIVILEGE_AFTERMARKET',
  'MACKCHAIN',
  'JOYROLL',
  'DOUBLE_ARROW_BELT',
  'DRB_BELT',
  'QADRI'
]
export const OPPORTUNITY_TYPES = [
  'NEW_BOILER',
  'BOILER_REPLACEMENT',
  'BOILER_UPGRADE',
  'FUEL_CONVERSION',
  'COGENERATION',
  'WASTE_TO_ENERGY',
  'ESP_NEW',
  'ESP_REPLACEMENT',
  'ESP_RETROFIT',
  'PRIVILEGE_BOILER_AFTERMARKET',
  'INDUSTRIAL_CHAIN_AFTERMARKET',
  'ROLLER_IDLER_PULLEY_AFTERMARKET',
  'CONVEYOR_BELT_AFTERMARKET',
  'HEAVY_ENGINEERING_SPARES'
]
export const SIGNAL_LEVELS = ['DIRECT', 'STRONG_INDIRECT', 'EARLY', 'NOISE']
export const PRIVILEGE_FITS = ['HIGH', 'MEDIUM', 'LOW', 'UNKNOWN']
export const CONFIDENCE_LEVELS = ['HIGH', 'MEDIUM', 'LOW']
export const SUPPLY_ROUTES = [
  'DIRECT_MANUFACTURE',
  'PARTNER_SUPPLY',
  'EPC_INTEGRATION',
  'UNKNOWN'
]
export const OPPORTUNITY_SCOPES = ['STANDALONE', 'PACKAGE', 'UNKNOWN']
export const INDUSTRY_PRIORITIES = [
  'HIGH',
  'NORMAL',
  'EXPLORATORY',
  'UNASSESSED'
]
export const TIMING_STATUSES = [
  'EARLY',
  'OPEN_WINDOW',
  'LATE',
  'ON_HOLD',
  'CLOSED',
  'UNKNOWN'
]
export const RECOMMENDED_ACTIONS = [
  'INTRODUCE',
  'FOLLOW_UP',
  'QUALIFY',
  'CHECK_NEXT_PACKAGE',
  'WATCH',
  'NONE'
]
export const IDENTITY_DECISIONS = [
  'UNREVIEWED',
  'MATCHED',
  'NEW_PROJECT',
  'AMBIGUOUS'
]
export const SOURCE_RELIABILITY = [
  'PRIMARY',
  'SECONDARY',
  'UNVERIFIED',
  'UNASSESSED'
]
export const DATA_ORIGINS = ['MOCK', 'HISTORICAL_RESEARCH', 'LIVE']
export const RESEARCH_REVIEW_STATUSES = [
  'USEFUL_SIGNAL',
  'TOO_EARLY',
  'TOO_LATE',
  'NOISE',
  'WRONG_FIT',
  'NEEDS_REVIEW'
]
export const CONTACT_RELATIONSHIP_LEVELS = ['KNOW', 'MET', 'ACTIVE', 'CLOSE']
export const CONTACT_STATUSES = ['ACTIVE', 'LEFT_COMPANY', 'UNKNOWN']
export const CONTACT_CONFIDENCE_LEVELS = ['HIGH', 'MEDIUM', 'LOW', 'UNKNOWN']
export const RELATIONSHIP_ROUTES = [
  'DIRECT_CONTACT',
  'CONTACT_MY_CONTACT_FIRST',
  'DIRECT_OR_COLD_APPROACH',
  'CONTACT_MY_CONTACT',
  'RESEARCH_CONTACT_PATH',
  'NONE'
]
export const COMMERCIAL_TRIGGERS = [
  'NONE',
  'SHUTDOWN',
  'MAINTENANCE_TENDER',
  'RECURRING_FAILURE',
  'EQUIPMENT_UPGRADE',
  'EXPANSION',
  'CAPACITY_INCREASE',
  'REFURBISHMENT',
  'RETROFIT',
  'REPLACEMENT',
  'SPARE_PART_PROCUREMENT',
  'SUPPLIER_DISSATISFACTION',
  'PERFORMANCE_PROBLEM',
  'EMISSION_ISSUE',
  'EQUIPMENT_AGING_WITH_EVIDENCE',
  'MATERIAL_CHANGE',
  'NEW_MATERIAL_HANDLING_PACKAGE',
  'UNKNOWN'
]
export const OUTREACH_CHANNELS = [
  'EMAIL',
  'SHORT_MESSAGE',
  'CALL',
  'INTRO_REQUEST',
  'SITE_VISIT',
  'MEETING'
]

/**
 * A fact belongs to ONE Signal. Every value retains its original wording/units.
 * @typedef {Object} EvidenceFact
 * @property {string} id Unique within the signal.
 * @property {string} field E.g. steam_capacity, gas_flow, outlet_dust, fuel, scope_responsibility.
 * @property {string} raw_value Exact short value or faithful extracted wording.
 * @property {string|null} unit Original unit, never silently converted.
 * @property {string|null} basis Wet/dry, normal/actual, gauge/absolute, oxygen reference, test conditions.
 * @property {string} locator Page, slide, table, section or paragraph.
 * @property {string|null} qualifier Approximate, proposed, client to confirm, etc.
 * @property {string|null} quote Optional short legally appropriate supporting excerpt.
 * @property {{value:number, unit:string, method:string}|null} normalized Optional derived conversion, never replaces raw evidence.
 *
 * @typedef {Object} EvidenceReference
 * @property {string} signal_id
 * @property {string} fact_id
 *
 * @typedef {Object} OpportunityInference
 * @property {string} opportunity_type One OPPORTUNITY_TYPES value.
 * @property {string|null} product_family Optional PRODUCT_FAMILIES value.
 * @property {string} confidence HIGH, MEDIUM or LOW (opportunity existence, not fit).
 * @property {string} rationale Analyst inference, separate from source facts.
 * @property {string[]} fact_ids Facts within this signal supporting this inference.
 * @property {string[]} unknowns Missing information, never inferred technical values.
 *
 * @typedef {Object} TechnicalRequirement
 * @property {string} field
 * @property {string|null} raw_value null means UNKNOWN, not zero or outside capability.
 * @property {string|null} unit
 * @property {string|null} basis
 * @property {EvidenceReference[]} evidence_refs Multiple conflicting claims may coexist.
 *
 * @typedef {Object} OpportunityAssessment
 * @property {string} id Stable opportunity/package id within its project.
 * @property {string} type One OPPORTUNITY_TYPES value.
 * @property {string} scope STANDALONE, PACKAGE or UNKNOWN. ESP can be STANDALONE.
 * @property {string|null} package_name
 * @property {string} supply_route One SUPPLY_ROUTES value; not a fit penalty.
 * @property {string} privilege_fit HIGH, MEDIUM, LOW or UNKNOWN.
 * @property {string|null} confidence null = not assessed; HIGH/MEDIUM/LOW when assessed.
 * @property {string|null} inference_summary
 * @property {string|null} fit_reason
 * @property {string[]} capability_claim_ids References to docs/PRIVILEGE-EVIDENCE.md.
 * @property {EvidenceReference[]} evidence_refs
 * @property {TechnicalRequirement[]} technical_requirements No mandatory boiler TPH for ESP.
 * @property {string[]} unknowns
 * @property {string[]} conflicts
 * @property {string|null} assessed_at
 *
 * @typedef {Object} ProductFitAssessment
 * @property {string} product_family One PRODUCT_FAMILIES value.
 * @property {string} fit HIGH, MEDIUM, LOW or UNKNOWN.
 * @property {string|null} confidence HIGH, MEDIUM, LOW or null.
 * @property {EvidenceReference[]} evidence_refs
 * @property {string|null} reason
 * @property {string|null} relevant_equipment
 * @property {string|null} application
 * @property {string} commercial_trigger One COMMERCIAL_TRIGGERS value.
 * @property {string} recommended_timing WATCH, MAP_INSTALLED_BASE, QUALIFY, CONTACT_NOW or NONE.
 * @property {string|null} last_evaluated_at
 *
 * @typedef {Object} PackageCommercialStatus
 * @property {string} package_status One CAPEX_PACKAGE_STATUSES value.
 * @property {boolean} active_capex_follow_up False once awarded/supplier committed.
 * @property {string|null} awarded_supplier
 * @property {string|null} epc_contractor
 * @property {string|null} equipment_supplier
 * @property {string|null} award_date
 * @property {string|null} commissioning_schedule
 */
export function createProductFit(product_family) {
  if (!PRODUCT_FAMILIES.includes(product_family))
    throw new Error('Unsupported product family.')
  return {
    product_family,
    fit: 'UNKNOWN',
    confidence: null,
    evidence_refs: [],
    reason: 'ยังไม่มี evidence ยืนยัน installed equipment หรือ commercial trigger สำหรับ product family นี้',
    relevant_equipment: null,
    application: null,
    commercial_trigger: 'UNKNOWN',
    recommended_timing: 'WATCH',
    last_evaluated_at: null
  }
}


export function createOpportunity(id, type) {
  if (typeof id !== 'string' || !id.trim() || !OPPORTUNITY_TYPES.includes(type))
    throw new Error('Opportunity needs a stable id and supported type.')
  return {
    id,
    type,
    product_family: null,
    lifecycle: 'PROJECT_CAPEX',
    package_status: 'UNKNOWN',
    active_capex_follow_up: true,
    awarded_supplier: null,
    epc_contractor: null,
    equipment_supplier: null,
    award_date: null,
    commissioning_schedule: null,
    scope: 'UNKNOWN',
    package_name: null,
    supply_route: 'UNKNOWN',
    privilege_fit: 'UNKNOWN',
    confidence: null,
    inference_summary: null,
    fit_reason: null,
    capability_claim_ids: [],
    evidence_refs: [],
    technical_requirements: [],
    unknowns: [],
    conflicts: [],
    assessed_at: null
  }
}

export function projectIntelligenceDefaults() {
  return {
    spec_version: INTELLIGENCE_SPEC_VERSION,
    opportunities: [],
    industry_priority: 'UNASSESSED',
    industry_priority_reason: null,
    identity: {
      plant_name: null,
      plant_aliases: [],
      asset_id: null,
      phase: null,
      parent_project_id: null,
      decision: 'UNREVIEWED',
      candidate_project_ids: [],
      rationale: null,
      evidence_refs: []
    },
    lifecycle: {
      project_status: 'UNKNOWN',
      aftermarket_status: 'UNKNOWN',
      commissioning_date: null,
      commercial_operation_date: null,
      plant_age_years: null,
      last_expansion_date: null,
      last_shutdown_date: null,
      operating_status_evidence_refs: [],
      notes: null
    },
    installed_base: installedBaseDefaults(),
    timing: {
      status: 'UNKNOWN',
      action: 'WATCH',
      what_changed: null,
      commercial_implication: null,
      contact_reason: null,
      contact_appropriate: null,
      basis_signal_ids: [],
      assessed_at: null,
      next_review_at: null
    },
    // Preserve prior reviewed assessments here when a future analyst changes them.
    assessment_history: []
  }
}

export function installedBaseDefaults() {
  return {
    status: 'UNKNOWN',
    equipment: [],
    product_fits: PRODUCT_FAMILIES.map((family) => createProductFit(family)),
    commercial_triggers: [],
    aftermarket_potential: 'UNKNOWN',
    review_interval_days: 180,
    last_installed_base_review_at: null,
    next_installed_base_review_at: null,
    last_commercial_trigger: null,
    active_aftermarket_opportunity: false,
    last_review_outcome: null,
    last_evaluated_at: null
  }
}

export function signalIntelligenceDefaults() {
  return {
    signal_level: null, // Unclassified is not NOISE or EARLY.
    source_reliability: 'UNASSESSED',
    source_version: null,
    publication_date_note: null, // Explain a missing publication date; never use detection as publication.
    event_date: null,
    event_key: null, // One event may have multiple source articles.
    material_change: null,
    facts: [],
    inferences: []
  }
}

export function monitoringDefaults(now = new Date().toISOString()) {
  return {
    cadence_days: 7,
    last_successful_scan_at: null,
    next_scheduled_scan_at: now,
    source_states: [],
    quarterly_deep_review: {
      prepared: true,
      last_completed_at: null,
      next_review_after: null,
      notes:
        'เตรียมไว้สำหรับ quarterly deep review ของ WATCHING/DORMANT projects แต่ยังไม่เปิด automation'
    }
  }
}

export function projectContactDefaults() {
  return {
    responsible_person: null,
    my_contact_ids: [],
    relationship_route: 'RESEARCH_CONTACT_PATH',
    route_reason:
      'ยังไม่พบผู้รับผิดชอบโครงการหรือคนที่ Ekathit รู้จักในข้อมูลที่เชื่อถือได้',
    outreach_draft: null
  }
}
