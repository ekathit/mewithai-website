import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

import { createStore } from './model.js'
import { prepareSignalIntelligence, upgradeStore } from './intelligence-model.js'
import { createOpportunity } from '../shared/intelligence.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dataFile =
  process.env.BORING_BOILER_DATA_FILE || path.join(root, '.local', 'data.json')
const detectedAt = new Date().toISOString()

const sources = {
  boi202406:
    'https://www.prnewswire.com/apac/news-releases/thailand-boi-approves-investment-worth-usd1-54-billion-in-biochemicals-data-centers-and-hospital-sets-new-promotion-category-for-the-repair-of-used-ev-batteries-and-ess-302172854.html',
  tge202407:
    'https://www.tge.co.th/en/investor-relations/updates/press-releases/147/tge-%E0%B9%80%E0%B8%9B%E0%B8%B4%E0%B8%94%E0%B8%A8%E0%B8%B1%E0%B8%81%E0%B8%A3%E0%B8%B2%E0%B8%8A%E0%B9%83%E0%B8%AB%E0%B8%A1%E0%B9%88%E0%B8%AA%E0%B8%94%E0%B9%83%E0%B8%AA-%E0%B8%8A%E0%B8%99%E0%B8%B0%E0%B8%9B%E0%B8%A3%E0%B8%B0%E0%B8%A1%E0%B8%B9%E0%B8%A5%E0%B9%82%E0%B8%84%E0%B8%A3%E0%B8%87%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B9%82%E0%B8%A3%E0%B8%87%E0%B9%84%E0%B8%9F%E0%B8%9F%E0%B9%89%E0%B8%B2%E0%B8%82%E0%B8%A2%E0%B8%B0%E0%B8%8A%E0%B8%B8%E0%B8%A1%E0%B8%8A%E0%B8%99-%E0%B8%88%E0%B8%8A%E0%B8%B1%E0%B8%A2%E0%B8%99%E0%B8%B2%E0%B8%97-8-mw-%E0%B8%94%E0%B8%B1%E0%B8%99%E0%B8%81%E0%B8%B3%E0%B8%A5%E0%B8%B1%E0%B8%87%E0%B8%81%E0%B8%B2%E0%B8%A3%E0%B8%9C%E0%B8%A5%E0%B8%B4%E0%B8%95%E0%B9%80%E0%B8%95%E0%B8%B4%E0%B8%9A%E0%B9%82%E0%B8%95%E0%B9%81%E0%B8%82%E0%B9%87%E0%B8%87%E0%B9%81%E0%B8%81%E0%B8%A3%E0%B9%88%E0%B8%87-%E0%B8%95%E0%B8%B2%E0%B8%A1%E0%B9%81%E0%B8%9C%E0%B8%99%E0%B8%A2%E0%B8%B8%E0%B8%97%E0%B8%98%E0%B8%A8%E0%B8%B2%E0%B8%AA%E0%B8%95%E0%B8%A3%E0%B9%8C%E0%B8%A1%E0%B8%B8%E0%B9%88%E0%B8%87%E0%B8%AA%E0%B8%B9%E0%B9%88-200-mw',
  tgeFactsheet:
    'https://www.tge.co.th/storage/downloads/factsheet/20251202-tge-factsheet-3q2025.pdf',
  tgeAgm2026:
    'https://www.tge.co.th/storage/downloads/shareholder-meeting/agm2026/20260508-tge-agm2026-minutes-th.pdf',
  aiibGulf:
    'https://www.aiib.org/en/projects/details/2026/approved/thailand-gulf-industrial-waste-to-energy-project.html',
  adbGulf:
    'https://www.adb.org/sites/default/files/linked-documents/58132-001-ld-01.pdf',
  andritzNps:
    'https://www.andritz.com/newsroom-en/pulp-paper/2026-05-28-nps-group',
  upoic:
    'https://lamsoon.co.th/wp-content/uploads/LST_MDA_Q1_2026_T_Final-1.pdf',
  ptg:
    'https://ptg.listedcompany.com/misc/one-report/ptg-one-report-2025-en.pdf',
  bangkok:
    'https://www.bangkokpost.com/business/general/3195369/cg-adding-2-bangkok-waste-power-plants',
  ckk:
    'https://sarens.prowly.com/425495-the-gulf-waste-to-energy-plant-in-chiang-mai-will-be-able-to-convert-650-tons-of-waste-into-energy-every-day'
}

function fact(id, field, rawValue, locator, overrides = {}) {
  return {
    id,
    field,
    raw_value: rawValue,
    unit: overrides.unit ?? null,
    basis: overrides.basis ?? null,
    locator,
    qualifier: overrides.qualifier ?? null,
    quote: overrides.quote ?? null,
    normalized: overrides.normalized ?? null
  }
}

function signal(caseId, source, facts, inference, overrides = {}) {
  return {
    id: `hist-signal-${caseId}`,
    project_id: `hist-project-${caseId}`,
    external_key: `historical-pilot-2024-2026:${caseId}`,
    source_title: source.title,
    url: source.url,
    source_type: source.type,
    source_organization: source.organization,
    published_date: source.publishedDate,
    detected_at: detectedAt,
    summary: source.summary,
    mock: false,
    intelligence: prepareSignalIntelligence({
      signal_level: overrides.signalLevel ?? 'STRONG_INDIRECT',
      source_reliability: overrides.reliability ?? 'PRIMARY',
      source_version: overrides.sourceVersion ?? null,
      publication_date_note: overrides.publicationDateNote ?? null,
      event_date: overrides.eventDate ?? source.publishedDate,
      event_key: overrides.eventKey ?? caseId,
      material_change: overrides.materialChange ?? true,
      facts,
      inferences: inference
        ? [
            {
              opportunity_type: inference.type,
              confidence: inference.confidence,
              rationale: inference.rationale,
              fact_ids: inference.factIds,
              unknowns: inference.unknowns
            }
          ]
        : []
    })
  }
}

function opportunity(caseId, type, fields) {
  return {
    ...createOpportunity(`hist-opp-${caseId}`, type),
    ...fields
  }
}

function project(entry) {
  const p = {
    id: `hist-project-${entry.id}`,
    company_id: `hist-company-${entry.id}`,
    project_name: entry.projectName,
    location: entry.location,
    industry: entry.industry,
    description: entry.description,
    stage: entry.stage,
    privilege_fit: entry.fit,
    privilege_fit_reason: entry.fitReason,
    relationship_status: 'NONE',
    last_contact_date: null,
    recommended_action: entry.action,
    why_now: entry.whyNow,
    first_detected: entry.firstDetected,
    last_signal_date:
      entry.lastSignalDate || entry.signal.published_date || entry.firstDetected,
    created_at: detectedAt,
    updated_at: detectedAt,
    mock: false,
    dataOrigin: 'HISTORICAL_RESEARCH',
    researchReviewStatus: 'NEEDS_REVIEW',
    researchNotes: entry.researchNotes ?? null,
    intelligence: {
      spec_version: '1.0',
      opportunities: [entry.opportunity],
      industry_priority: entry.priority,
      industry_priority_reason: entry.priorityReason,
      identity: {
        plant_name: entry.plantName ?? null,
        plant_aliases: entry.plantAliases ?? [],
        asset_id: entry.assetId ?? null,
        phase: entry.phase ?? null,
        parent_project_id: entry.parentProjectId ?? null,
        decision: entry.identityDecision ?? 'NEW_PROJECT',
        candidate_project_ids: entry.candidateProjectIds ?? [],
        rationale: entry.identityRationale,
        evidence_refs: [{ signal_id: entry.signal.id, fact_id: 'f1' }]
      },
      timing: {
        status: entry.timingStatus,
        action: entry.timingAction,
        what_changed: entry.whatChanged,
        commercial_implication: entry.commercialImplication,
        contact_reason: entry.contactReason,
        contact_appropriate: entry.contactAppropriate,
        basis_signal_ids: [entry.signal.id],
        assessed_at: detectedAt,
        next_review_at: entry.nextReviewAt ?? null
      },
      assessment_history: []
    }
  }
  return p
}

const boiSource = {
  title: 'Thailand BOI approves investments in biochemicals, data centers, power plants',
  url: sources.boi202406,
  type: 'BOI press release via PRNewswire',
  organization: 'Thailand Board of Investment',
  publishedDate: '2024-06-17',
  summary:
    'BOI approval round included biochemicals and power projects; this is a boundary-period source retained for benchmark steam/power signal testing.'
}

const entries = [
  {
    id: 'npp12-biomass-steam',
    companyName: 'National Power Plant 12 Co., Ltd.',
    aliases: ['NPP12'],
    projectName: 'Biomass electricity and steam project',
    location: '304 Industrial Park, Prachinburi',
    industry: 'Biomass / cogeneration',
    description:
      'BOI-approved biomass-fuel project to generate electricity and industrial steam at 304 Industrial Park in Prachinburi. Boiler pressure, temperature and supplier were not stated in the reviewed source.',
    stage: 'DEVELOPING',
    fit: 'HIGH',
    fitReason:
      'Biomass steam and cogeneration match Privilege evidence, but technical duty and procurement route are unknown.',
    action: 'WATCH',
    whyNow:
      'BOI approval was an early public project-formation signal. It justified tracking and qualification, but not a fake current alert in September 2026.',
    firstDetected: '2024-06-17',
    priority: 'HIGH',
    priorityReason: 'Biomass/cogeneration is a high initial priority segment.',
    timingStatus: 'EARLY',
    timingAction: 'WATCH',
    whatChanged: 'BOI approval identified a biomass electricity and steam project.',
    commercialImplication:
      'The explicit steam output makes a boiler or steam-island package plausible.',
    contactReason: 'Track for EIA, EPC or equipment-definition evidence.',
    contactAppropriate: false,
    identityRationale:
      'Project company name and industrial park/province are stated; asset-level details remain unknown.',
    signal: null,
    opportunity: null
  },
  {
    id: 'thai-containers-cogen',
    companyName: 'SCG Group',
    aliases: ['Thai Containers Group', 'SCG Packaging', 'SCGP'],
    projectName: 'Electricity and steam cogeneration project',
    location: 'Map Ta Phut Industrial Estate, Rayong',
    industry: 'Paper / packaging / cogeneration',
    description:
      'BOI source described an SCG Group electricity and steam cogeneration investment at Map Ta Phut Industrial Estate in Rayong. Boiler technology and procurement status were not stated.',
    stage: 'DEVELOPING',
    fit: 'MEDIUM',
    fitReason:
      'Cogeneration and steam fit the commercial envelope; paper/packaging also matters for ESP, but package scope is unknown.',
    action: 'WATCH',
    whyNow:
      'The approval pointed to a future steam/power package but did not show equipment procurement. It should be tracked for EPC or utility package evidence.',
    firstDetected: '2024-06-17',
    priority: 'HIGH',
    priorityReason:
      'Cogeneration is a high priority theme; paper/packaging is relevant especially for ESP and steam duties.',
    timingStatus: 'EARLY',
    timingAction: 'WATCH',
    whatChanged: 'BOI approved an electricity and steam cogeneration project.',
    commercialImplication:
      'A cogeneration steam island could create boiler, BOP or ESP scope.',
    contactReason: 'Wait for plant location, duty and EPC evidence.',
    contactAppropriate: false,
    identityRationale:
      'Sponsor and industrial estate/province are stated; exact asset identity remains unknown.',
    signal: null,
    opportunity: null
  },
  {
    id: 'super-earth-nonthaburi-wte',
    companyName: 'Super Earth Energy 8 Co., Ltd.',
    aliases: ['SEE8'],
    projectName: 'Municipal waste power plant',
    location: 'Nonthaburi',
    industry: 'RDF / waste-to-energy',
    description:
      'BOI-approved municipal waste power project in Nonthaburi. Waste handling and boiler/ESP configuration were not stated in the reviewed source.',
    stage: 'DEVELOPING',
    fit: 'MEDIUM',
    fitReason:
      'Waste-to-energy is in scope through partner/EPC routes; exact combustion and air-pollution-control package is unknown.',
    action: 'WATCH',
    whyNow:
      'The approval created an early WTE watch item, but the public source did not show equipment definition or a live procurement window.',
    firstDetected: '2024-06-17',
    priority: 'HIGH',
    priorityReason: 'RDF/WTE projects are a high initial priority segment.',
    timingStatus: 'EARLY',
    timingAction: 'WATCH',
    whatChanged: 'BOI approved a municipal waste power project.',
    commercialImplication:
      'Thermal waste power plausibly involves a steam generator and particulate-control package.',
    contactReason: 'Track for EIA, PPA, EPC and boiler/ESP package evidence.',
    contactAppropriate: false,
    identityRationale:
      'Project company and province are stated; site and asset details remain open.',
    signal: null,
    opportunity: null
  },
  {
    id: 'braskem-siam-bioethylene',
    companyName: 'Braskem Siam Company Limited',
    aliases: ['Braskem Siam'],
    projectName: 'Bio-ethylene plant',
    location: 'Thailand site not stated in reviewed source',
    industry: 'Chemical / petrochemical',
    description:
      'BOI-approved bio-ethylene project. It is retained as a lower-priority process-heat watch item because steam, fuel and emissions packages were not stated.',
    stage: 'WATCHING',
    fit: 'UNKNOWN',
    fitReason:
      'Chemical processing may need utilities, but the reviewed public source did not establish boiler, steam or ESP duty.',
    action: 'WATCH',
    whyNow:
      'This is a useful test of restraint: the investment is real, but Boring Boiler should not invent a boiler from a chemical plant announcement.',
    firstDetected: '2024-06-17',
    priority: 'NORMAL',
    priorityReason:
      'Chemical/petrochemical is normal priority and needs specific process-utility evidence.',
    timingStatus: 'EARLY',
    timingAction: 'WATCH',
    whatChanged: 'BOI approved a bio-ethylene investment.',
    commercialImplication:
      'Possible process heat or emissions scope exists, but it is unproven.',
    contactReason: 'Identify process utility requirements before qualification.',
    contactAppropriate: false,
    identityRationale:
      'Company/project is specific; plant site and utility scope are unknown.',
    signal: null,
    opportunity: null
  }
]

const tgeProjects = [
  ['tes-skw-sa-kaeo', 'TES SKW', 'Sa Kaeo', '8 MW'],
  ['tes-rbr-ratchaburi', 'TES RBR', 'Ratchaburi', '8 MW'],
  ['tes-cpn-chumphon', 'TES CPN', 'Chumphon', '6 MW'],
  ['tes-tcn-tha-chin', 'TES TCN', 'Samut Sakhon', '9.9 MW'],
  ['tes-cnt-chai-nat', 'TES CNT', 'Chai Nat', '8 MW']
]
for (const [id, code, province, capacity] of tgeProjects) {
  entries.push({
    id,
    companyName: `${code} project company`,
    aliases: [code, 'Thachang Green Energy'],
    projectName: `${code} community waste-to-energy plant`,
    location: province,
    industry: 'RDF / waste-to-energy',
    description:
      `TGE public materials identify ${code} as a community waste-to-energy project with installed capacity around ${capacity}. Boiler, fuel-preparation and ESP details were not stated in the pilot source.`,
    stage: 'DEVELOPING',
    fit: 'MEDIUM',
    fitReason:
      'WTE/RDF is in scope, likely through partner or EPC integration; detailed thermal package remains unknown.',
    action: 'WATCH',
    whyNow:
      'Selection/development evidence makes this a real WTE project to track, but no reviewed source showed an open boiler or ESP procurement window.',
    firstDetected: id === 'tes-cnt-chai-nat' ? '2024-07-10' : '2024-11-01',
    priority: 'HIGH',
    priorityReason: 'RDF/WTE is a high initial priority segment.',
    timingStatus: 'EARLY',
    timingAction: 'WATCH',
    whatChanged:
      'TGE materials identified the project as selected or under development.',
    commercialImplication:
      'A thermal WTE plant may need steam-generation and particulate-control packages.',
    contactReason: 'Track PPA, EIA, EPC and equipment package progress.',
    contactAppropriate: false,
    identityRationale:
      'Project code and province are stated; exact plant coordinates and equipment packages remain unknown.',
    signal: null,
    opportunity: null
  })
}

const gulfBorrowers = [
  'Power Watt 2 Company Limited',
  'Power Watt 1 Company Limited',
  'Green Scene Energy Company Limited',
  'Thorsaeng Energy Company Limited',
  'Khiang Kan Energy Company Limited',
  'Phan Saeng Dao Company Limited',
  'Proudkwan Power Company Limited',
  'Green Care Energy Company Limited',
  'Phraofa Power Company Limited',
  'Me Preme Energy Company Limited',
  'The Prao Power Company Limited',
  'Meekwan Power Company Limited'
]
for (const name of gulfBorrowers) {
  const id = `gulf-iwte-${name
    .toLowerCase()
    .replace(/ company limited|[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')}`
  entries.push({
    id,
    companyName: name,
    aliases: ['Gulf IWTE program'],
    projectName: 'Industrial waste-to-energy power plant',
    location: 'Thailand site not stated in reviewed source',
    industry: 'Industrial waste-to-energy',
    description:
      'AIIB/ADB materials identify this as one of 12 Gulf industrial waste-to-energy project companies under a combined 96 MW contracted-capacity program. Individual site and package details were not stated in the reviewed page.',
    stage: 'DEVELOPING',
    fit: 'MEDIUM',
    fitReason:
      'Industrial WTE with CEMS and air-emissions obligations is relevant to boiler/ESP qualification; individual plant duty remains unknown.',
    action: 'WATCH',
    whyNow:
      'Financing/project disclosure shows a real construction program. Because individual site packages are not broken out, this should be reviewed as a program signal before sales action.',
    firstDetected: '2026-01-01',
    priority: 'HIGH',
    priorityReason: 'Industrial WTE/RDF is a high initial priority segment.',
    timingStatus: 'OPEN_WINDOW',
    timingAction: 'QUALIFY',
    whatChanged:
      'AIIB/ADB project disclosure identified a 12-plant Gulf IWTE program.',
    commercialImplication:
      'Thermal IWTE plants plausibly require steam-generation, flue-gas and particulate-control packages.',
    contactReason:
      'Qualify whether package decisions remain open for any named project company.',
    contactAppropriate: null,
    identityDecision: 'AMBIGUOUS',
    identityRationale:
      'Borrower company is named, but site, cluster and package identity were not stated in the reviewed source.',
    signal: null,
    opportunity: null
  })
}

entries.push(
  {
    id: 'nps-double-a-recovery-boiler',
    companyName: 'National Power Supply Public Company Limited',
    aliases: ['NPS', 'Double A'],
    projectName: 'Recovery boiler and evaporation plant package',
    location: 'Prachinburi industrial complex',
    industry: 'Paper / pulp',
    description:
      'ANDRITZ announced an order from NPS Group for a recovery boiler, ESP, ash re-crystallization and evaporation plant package. This is explicit boiler/ESP evidence but already at supplier award stage.',
    stage: 'PROCUREMENT',
    fit: 'UNKNOWN',
    fitReason:
      'The equipment need is explicit, but a recovery boiler is not documented as Privilege direct manufacture; ESP/auxiliary routes need separate qualification.',
    action: 'CHECK_NEXT_PACKAGE',
    whyNow:
      'This is a benchmark too-late case: the boiler supplier was already announced. The useful next action would be to inspect remaining ESP, BOP, service or future-phase scope.',
    firstDetected: '2026-05-28',
    priority: 'HIGH',
    priorityReason: 'Paper/pulp is high priority for ESP and relevant steam duties.',
    timingStatus: 'LATE',
    timingAction: 'CHECK_NEXT_PACKAGE',
    whatChanged:
      'A named supplier announced a recovery boiler, ESP and evaporation package order.',
    commercialImplication:
      'Explicit boiler/ESP package confirms demand, but the named package appears awarded.',
    contactReason: 'Review whether any unawarded ESP/service scope exists.',
    contactAppropriate: false,
    identityRationale:
      'Owner, group and package are named in supplier announcement.',
    signal: null,
    opportunity: null
  },
  {
    id: 'upoic-efb-boiler',
    companyName: 'United Palm Oil Industry Public Company Limited',
    aliases: ['UPOIC', 'Lam Soon Thailand'],
    projectName: 'Empty Fruit Bunch boiler project',
    location: 'Thailand palm oil operations',
    industry: 'Palm / agro-industrial processing',
    description:
      'Lam Soon/UPOIC reporting identified an Empty Fruit Bunch boiler project under implementation. The accessible Q1 2026 company document showed project progress, but key technical specifications stayed unstated.',
    stage: 'DEVELOPING',
    fit: 'HIGH',
    fitReason:
      'Palm waste and boiler duty align with Privilege evidence, especially reciprocating grate/palm-waste context; TPH, pressure and supplier are unknown.',
    action: 'QUALIFY',
    whyNow:
      'The project is explicit and still in progress in the reviewed source. A human review should qualify whether any boiler, auxiliary or upgrade scope remains open.',
    firstDetected: '2026-05-08',
    priority: 'HIGH',
    priorityReason: 'Palm/agro-industrial processing is high when process/biomass linked.',
    timingStatus: 'OPEN_WINDOW',
    timingAction: 'QUALIFY',
    whatChanged: 'Company reporting showed the EFB boiler project in progress.',
    commercialImplication:
      'Explicit EFB boiler implementation may create boiler, fuel-handling, emissions or service scope.',
    contactReason: 'Qualify package status, supplier, duty and open battery limits.',
    contactAppropriate: null,
    identityRationale:
      'Company and project name are explicit; exact plant/site needs source confirmation.',
    signal: null,
    opportunity: null
  },
  {
    id: 'ptg-ban-phru-rdf',
    companyName: 'PTG Energy Public Company Limited',
    aliases: ['PTG', 'SRTSB'],
    projectName: 'Ban Phru RDF alternative fuel and WTE development',
    location: 'Ban Phru, Songkhla',
    industry: 'RDF / waste-to-energy',
    description:
      'PTG reporting discussed a Ban Phru solid-waste/RDF initiative connected to electricity generation and sustainable waste management. Boiler and ESP package details were not stated in the pilot source.',
    stage: 'DEVELOPING',
    fit: 'MEDIUM',
    fitReason:
      'RDF/WTE is in scope through partner/EPC routes, but the source did not specify thermal technology or package responsibilities.',
    action: 'WATCH',
    whyNow:
      'The signal is commercially interesting but not yet enough for CONTACT_NOW without package-definition evidence.',
    firstDetected: '2026-03-31',
    priority: 'HIGH',
    priorityReason: 'RDF/WTE is a high initial priority segment.',
    timingStatus: 'EARLY',
    timingAction: 'WATCH',
    whatChanged: 'PTG materials identified RDF/solid-waste energy development.',
    commercialImplication:
      'If thermal WTE is confirmed, boiler and particulate-control qualification could matter.',
    contactReason: 'Watch for EIA, EPC, boiler/ESP or combustion-technology evidence.',
    contactAppropriate: false,
    identityRationale:
      'Ban Phru and sponsor context are specific; package identity remains unclear.',
    signal: null,
    opportunity: null
  },
  {
    id: 'bangkok-on-nut-wte',
    companyName: 'Bangkok Metropolitan Administration',
    aliases: ['BMA'],
    projectName: 'On Nut waste-to-energy plant',
    location: 'On Nut, Bangkok',
    industry: 'RDF / waste-to-energy',
    description:
      'Bangkok public reporting identified an On Nut waste-to-energy plant addition. This is useful as a construction-stage WTE signal; detailed boiler and ESP scope remains unknown.',
    stage: 'DEVELOPING',
    fit: 'MEDIUM',
    fitReason:
      'WTE is relevant, but a municipal concession project may already have major technology decisions locked.',
    action: 'CHECK_NEXT_PACKAGE',
    whyNow:
      'This is a likely late-stage public signal. It should be used to tune lead-time detection, not to create a current urgency alert.',
    firstDetected: '2026-05-19',
    priority: 'HIGH',
    priorityReason: 'RDF/WTE is a high initial priority segment.',
    timingStatus: 'LATE',
    timingAction: 'CHECK_NEXT_PACKAGE',
    whatChanged: 'Public reporting described a planned Bangkok WTE plant addition.',
    commercialImplication:
      'Thermal waste treatment may require steam-generation and emissions packages.',
    contactReason: 'Check remaining packages or future municipal WTE phases.',
    contactAppropriate: false,
    identityRationale:
      'Municipal owner and plant area are stated in public reporting.',
    signal: null,
    opportunity: null
  },
  {
    id: 'bangkok-nong-khaem-wte-2',
    companyName: 'Bangkok Metropolitan Administration',
    aliases: ['BMA'],
    projectName: 'Nong Khaem second waste-to-energy plant',
    location: 'Nong Khaem, Bangkok',
    industry: 'RDF / waste-to-energy',
    description:
      'Bangkok public reporting identified a second Nong Khaem waste-to-energy plant. It is distinct from the On Nut project by site.',
    stage: 'DEVELOPING',
    fit: 'MEDIUM',
    fitReason:
      'WTE is relevant, but the reviewed source did not state boiler/ESP technical duty or supplier status.',
    action: 'CHECK_NEXT_PACKAGE',
    whyNow:
      'The project is visible, but likely late for core technology unless remaining packages or future phases are open.',
    firstDetected: '2026-05-19',
    priority: 'HIGH',
    priorityReason: 'RDF/WTE is a high initial priority segment.',
    timingStatus: 'LATE',
    timingAction: 'CHECK_NEXT_PACKAGE',
    whatChanged: 'Public reporting described a second Nong Khaem WTE plant.',
    commercialImplication:
      'Thermal waste treatment may require steam-generation and emissions packages.',
    contactReason: 'Check remaining packages or future municipal WTE phases.',
    contactAppropriate: false,
    identityRationale:
      'Same municipal owner as On Nut, but different site, so kept as a separate project.',
    signal: null,
    opportunity: null
  },
  {
    id: 'gulf-chiangmai-wte',
    companyName: 'Gulf Chiangmai Waste to Energy Company Limited',
    aliases: ['Gulf Chiang Mai WtE', 'Gulf Energy'],
    projectName: 'Chiang Mai waste-to-energy plant',
    location: 'Chiang Mai',
    industry: 'RDF / waste-to-energy',
    description:
      'CKK project material identifies a Gulf Chiang Mai waste-to-energy project under construction. Boiler and ESP duty were not stated in the reviewed project page.',
    stage: 'PROCUREMENT',
    fit: 'MEDIUM',
    fitReason:
      'WTE is relevant, but construction-stage evidence may be late for core equipment packages.',
    action: 'CHECK_NEXT_PACKAGE',
    whyNow:
      'The project page shows construction evidence, making it a late-window benchmark rather than a current sales alert.',
    firstDetected: '2025-09-23',
    priority: 'HIGH',
    priorityReason: 'RDF/WTE is a high initial priority segment.',
    timingStatus: 'LATE',
    timingAction: 'CHECK_NEXT_PACKAGE',
    whatChanged: 'Construction project page identified Gulf Chiang Mai WTE work.',
    commercialImplication:
      'Thermal WTE scope could include boiler and emissions packages, but main procurement may be committed.',
    contactReason: 'Check unawarded packages, service scope or future plants.',
    contactAppropriate: false,
    identityRationale:
      'Project company and province are named by the contractor project page.',
    signal: null,
    opportunity: null
  }
)

for (const entry of entries) {
  const caseFacts =
    entry.id.startsWith('gulf-iwte-')
      ? [
          fact(
            'f1',
            'program_scope',
            'One of 12 industrial waste-to-energy power plants in Thailand with 96 MW combined contracted capacity',
            'AIIB project page; ADB linked document borrower list',
            { unit: 'MW', basis: 'combined contracted capacity' }
          )
        ]
      : entry.id.startsWith('tes-') || entry.id === 'tge-ubon-wte'
        ? [
            fact(
              'f1',
              'project_scope',
              `${entry.projectName}; ${entry.location}; capacity stated where available in TGE materials`,
              'TGE press release/factsheet/shareholder materials',
              { qualifier: 'Boiler and ESP details not stated' }
            )
          ]
        : entry.id.includes('boi') || ['npp12-biomass-steam', 'thai-containers-cogen', 'super-earth-nonthaburi-wte', 'braskem-siam-bioethylene'].includes(entry.id)
          ? [
              fact(
                'f1',
                'investment_approval',
                entry.description,
                'BOI approval press release',
                { qualifier: 'Boundary-period June 2024 source' }
              )
            ]
          : [
              fact('f1', 'project_scope', entry.description, 'Reviewed source summary')
            ]
  const type =
    entry.id === 'nps-double-a-recovery-boiler'
      ? 'NEW_BOILER'
      : entry.id === 'upoic-efb-boiler'
        ? 'NEW_BOILER'
        : entry.id === 'thai-containers-cogen' ||
            entry.id === 'npp12-biomass-steam'
          ? 'COGENERATION'
          : entry.id === 'braskem-siam-bioethylene'
            ? 'NEW_BOILER'
            : 'WASTE_TO_ENERGY'
  const confidence =
    ['npp12-biomass-steam', 'thai-containers-cogen', 'nps-double-a-recovery-boiler', 'upoic-efb-boiler'].includes(entry.id)
      ? 'HIGH'
      : entry.id === 'braskem-siam-bioethylene'
        ? 'LOW'
        : 'MEDIUM'
  const source =
    entry.id.startsWith('gulf-iwte-')
      ? {
          title: 'Thailand: Gulf Industrial Waste to Energy Project',
          url: sources.aiibGulf,
          type: 'Multilateral development bank project disclosure',
          organization: 'AIIB / ADB',
          publishedDate: null,
          summary:
            'AIIB/ADB disclosure identifies 12 IWTE plants, combined contracted capacity and borrower companies.'
        }
      : entry.id.startsWith('tes-') || entry.id === 'tge-ubon-wte'
        ? {
            title: 'TGE waste-to-energy project disclosures',
            url: entry.id === 'tes-cnt-chai-nat' ? sources.tge202407 : sources.tgeFactsheet,
            type: 'Company investor disclosure',
            organization: 'Thachang Green Energy PCL',
            publishedDate:
              entry.id === 'tes-cnt-chai-nat' ? '2024-07-10' : '2025-12-02',
            summary:
              'TGE disclosures identify selected or developing community waste-to-energy projects and installed capacities where stated.'
          }
        : entry.id === 'nps-double-a-recovery-boiler'
          ? {
              title:
                'National Power Supply, Thailand, expands renewable energy generation with ANDRITZ recovery boiler',
              url: sources.andritzNps,
              type: 'Technology supplier announcement',
              organization: 'ANDRITZ',
              publishedDate: '2026-05-28',
              summary:
                'Supplier announcement identifies a recovery boiler, ESP, ash re-crystallization and evaporation plant order.'
            }
          : entry.id === 'upoic-efb-boiler'
            ? {
                title: 'Lam Soon Thailand management discussion Q1 2026',
                url: sources.upoic,
                type: 'Company investor disclosure',
                organization: 'Lam Soon (Thailand) PCL',
                publishedDate: '2026-05-08',
                summary:
                  'Company disclosure reports progress on the Empty Fruit Bunch boiler project.'
              }
            : entry.id === 'ptg-ban-phru-rdf'
              ? {
                  title: 'PTG One Report 2025',
                  url: sources.ptg,
                  type: 'SET company annual report',
                  organization: 'PTG Energy PCL',
                  publishedDate: '2026-03-31',
                  summary:
                    'Annual report discusses alternative-fuel/RDF development from solid waste in Ban Phru.'
                }
              : entry.id.startsWith('bangkok-')
                ? {
                    title: 'Bangkok to add two waste-to-energy plants',
                    url: sources.bangkok,
                    type: 'Business news',
                    organization: 'Bangkok Post',
                    publishedDate: '2026-05-19',
                    summary:
                      'News report identifies On Nut and Nong Khaem WTE plant additions.'
                  }
                : entry.id === 'gulf-chiangmai-wte'
                  ? {
                      title:
                        'The GULF Waste-to-Energy Plant in Chiang Mai will be able to convert 650 tons of waste into energy every day',
                      url: sources.ckk,
                      type: 'Construction/supplier project announcement',
                      organization: 'Sarens',
                      publishedDate: '2025-09-23',
                      summary:
                        'Supplier project announcement identifies Gulf Chiang Mai waste-to-energy construction and steam-generation process.'
                    }
                  : boiSource
  entry.signal = signal(
    entry.id,
    source,
    caseFacts,
    {
      type,
      confidence,
      rationale: entry.commercialImplication,
      factIds: ['f1'],
      unknowns:
        type === 'WASTE_TO_ENERGY'
          ? ['boiler technology', 'steam capacity', 'ESP/baghouse scope', 'EPC package status']
          : ['boiler capacity', 'pressure', 'temperature', 'supplier', 'battery limits']
    },
    {
      signalLevel:
        entry.id === 'braskem-siam-bioethylene'
          ? 'EARLY'
          : entry.id === 'nps-double-a-recovery-boiler' ||
              entry.id === 'upoic-efb-boiler'
            ? 'DIRECT'
            : 'STRONG_INDIRECT',
      eventDate: entry.firstDetected,
      publicationDateNote:
        source.publishedDate === null
          ? 'The reviewed source page/document did not expose a precise publication date; the project belongs to the 2024-2026 pilot window.'
          : null
    }
  )
  entry.opportunity = opportunity(entry.id, type, {
    scope: type === 'WASTE_TO_ENERGY' ? 'PACKAGE' : 'UNKNOWN',
    package_name:
      type === 'WASTE_TO_ENERGY'
        ? 'Thermal WTE / steam and emissions package'
        : null,
    supply_route:
      type === 'WASTE_TO_ENERGY' ? 'EPC_INTEGRATION' : 'UNKNOWN',
    privilege_fit: entry.fit,
    confidence,
    inference_summary: entry.commercialImplication,
    fit_reason: entry.fitReason,
    capability_claim_ids:
      type === 'WASTE_TO_ENERGY'
        ? ['P-SCOPE', 'P-SAMKITEC', 'W-ESP']
        : entry.id === 'upoic-efb-boiler'
          ? ['P-RECIPROCATING', 'P-SCOPE']
          : ['P-SCOPE'],
    evidence_refs: [{ signal_id: entry.signal.id, fact_id: 'f1' }],
    technical_requirements: [
      {
        field: 'technical_duty',
        raw_value: null,
        unit: null,
        basis: 'UNKNOWN from source',
        evidence_refs: [{ signal_id: entry.signal.id, fact_id: 'f1' }]
      }
    ],
    unknowns: entry.signal.intelligence.inferences[0].unknowns,
    conflicts: [],
    assessed_at: detectedAt
  })
}

const companies = entries.map((entry) => ({
  id: `hist-company-${entry.id}`,
  name: entry.companyName,
  industry: entry.industry,
  aliases: entry.aliases ?? [],
  created_at: detectedAt
}))
const projects = entries.map(project)
const signals = entries.map((entry) => entry.signal)

const store = createStore(dataFile)
const data = store.read()
const backup = `${dataFile}.pre-historical-pilot.bak`
if (!fs.existsSync(backup)) fs.copyFileSync(dataFile, backup)

const expectedCompanyIds = new Set(companies.map((c) => c.id))
const expectedProjectIds = new Set(projects.map((p) => p.id))
const expectedSignalIds = new Set(signals.map((s) => s.id))
data.companies = data.companies.filter(
  (c) => !c.id.startsWith('hist-company-') || expectedCompanyIds.has(c.id)
)
data.projects = data.projects.filter(
  (p) => !p.id.startsWith('hist-project-') || expectedProjectIds.has(p.id)
)
data.signals = data.signals.filter(
  (s) => !s.id.startsWith('hist-signal-') || expectedSignalIds.has(s.id)
)

const companyIds = new Set(data.companies.map((c) => c.id))
const projectIds = new Set(data.projects.map((p) => p.id))
const signalIds = new Set(data.signals.map((s) => s.id))
for (const company of companies) {
  if (!companyIds.has(company.id)) data.companies.push(company)
  else Object.assign(data.companies.find((c) => c.id === company.id), company)
}
for (const p of projects) {
  if (!projectIds.has(p.id)) data.projects.push(p)
  else Object.assign(data.projects.find((existing) => existing.id === p.id), p)
}
for (const s of signals) {
  if (!signalIds.has(s.id)) data.signals.push(s)
  else Object.assign(data.signals.find((existing) => existing.id === s.id), s)
}

store.save(upgradeStore(data))
console.log(
  JSON.stringify(
    {
      dataFile,
      importedProjects: projects.length,
      importedSignals: signals.length,
      totalProjects: data.projects.length,
      totalSignals: data.signals.length,
      alerts: data.alerts.length
    },
    null,
    2
  )
)
