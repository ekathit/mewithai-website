import { upgradeStore } from '../../server/intelligence-model.js'

const day = 86400000
const iso = (date) => new Date(date).toISOString()

export function seed(now = Date.now()) {
  const rows = [
    [
      'Khon Kaen Sugar',
      'Biomass steam capacity expansion',
      'Khon Kaen',
      'Sugar / biomass',
      'CONTACT_NOW',
      'HIGH',
      'NONE',
      null,
      'EIA amendment + capacity expansion information detected.',
      'Introduce Privilege',
      'The mock expansion has moved toward equipment planning. An early introduction could shape the steam specification.'
    ],
    [
      'GETABEC',
      'Industrial steam partnership opportunity',
      'Samut Prakan',
      'Industrial utilities',
      'CONTACT_NOW',
      'HIGH',
      'VISITED',
      335,
      'New project activity after a long quiet period.',
      'Follow up',
      'You visited 11 months ago. Renew the relationship while this mock project is being scoped.'
    ],
    [
      'TPIPP',
      'RDF energy recovery train',
      'Saraburi',
      'RDF / waste-to-energy',
      'DEVELOPING',
      'MEDIUM',
      'CONTACTED',
      80,
      'Feasibility scope updated; project revived from dormancy.',
      'Confirm development scope',
      'A revived mock feasibility study suggests progress, but combustion and fuel requirements need qualification.'
    ],
    [
      'Siam Food Processing (demo)',
      'Process steam reliability upgrade',
      'Nakhon Pathom',
      'Food processing',
      'DEVELOPING',
      'HIGH',
      'NONE',
      null,
      'Engineering study added to expansion plan.',
      'Watch for engineering appointment',
      'A steam-led expansion could fit well; wait for evidence of an engineering partner.'
    ],
    [
      'Eastern Chemicals (demo)',
      'Specialty chemical utility package',
      'Rayong',
      'Chemical / petrochemical',
      'WATCHING',
      'LOW',
      'NONE',
      null,
      'Early concept points to electric process heat.',
      'Qualify heat requirements',
      'The mock process may use electric heating. Boiler suitability remains low.'
    ],
    [
      'Chao Phraya Energy (demo)',
      'Industrial cogeneration phase II',
      'Ayutthaya',
      'Cogeneration',
      'WATCHING',
      'MEDIUM',
      'ACTIVE',
      21,
      'Land study continues; no procurement movement.',
      'Keep relationship warm',
      'Long-running early development. No immediate sales action is justified.'
    ],
    [
      'Northern Sugar (demo)',
      'Bagasse boiler replacement',
      'Kamphaeng Phet',
      'Sugar / biomass',
      'WATCHING',
      'HIGH',
      'NONE',
      null,
      'Maintenance review mentions ageing steam assets.',
      'Watch next budget cycle',
      'The mock replacement need is plausible but budget approval has not appeared.'
    ],
    [
      'Green Circular Power (demo)',
      'Municipal RDF steam island',
      'Chonburi',
      'RDF / waste-to-energy',
      'DORMANT',
      'MEDIUM',
      'CONTACTED',
      410,
      'No new activity after feasibility pause.',
      'Wait for project restart',
      'Fuel supply uncertainty has paused development. Keep the history for a future restart.'
    ],
    [
      'Thai Harvest Foods (demo)',
      'New food drying line',
      'Nakhon Ratchasima',
      'Food processing',
      'DEVELOPING',
      'HIGH',
      'NONE',
      null,
      'Capacity plan names a new drying line.',
      'Confirm steam demand',
      'The mock drying process may require consistent saturated steam; utility sizing is still unknown.'
    ],
    [
      'Coastal Petrochem (demo)',
      'High-pressure utility replacement',
      'Rayong',
      'Chemical / petrochemical',
      'PROCUREMENT',
      'LOW',
      'NONE',
      null,
      'Tender shortlist reportedly finalized in the scenario.',
      'Check next package',
      'Probably too late for this package. Avoid spending time unless the scope reopens.'
    ],
    [
      'Central Utilities (demo)',
      'Shared steam network extension',
      'Pathum Thani',
      'Industrial utilities',
      'WON',
      'HIGH',
      'ACTIVE',
      7,
      'Mock supply agreement completed.',
      'Maintain relationship',
      'The example is won; preserve its history and continue delivery conversations.'
    ],
    [
      'Isan Cogen (demo)',
      'Captive generation redevelopment',
      'Udon Thani',
      'Cogeneration',
      'LOST',
      'MEDIUM',
      'CONTACTED',
      120,
      'Another technology selected in the scenario.',
      'Archive learning',
      'The mock package is closed. Retain context for future phases.'
    ]
  ]
  const companies = [],
    projects = [],
    signals = [],
    humanActivities = [],
    alerts = []
  rows.forEach((r, i) => {
    const [
      name,
      project_name,
      location,
      industry,
      stage,
      privilege_fit,
      relationship_status,
      contactDays,
      latest,
      recommended_action,
      why_now
    ] = r
    const id = `project-${i + 1}`,
      company_id = `company-${i + 1}`
    const first = iso(now - (730 + i * 12) * day),
      last = iso(now - i * 3 * day)
    companies.push({ id: company_id, name, industry, created_at: first })
    projects.push({
      id,
      company_id,
      project_name,
      location,
      industry,
      description: `Mock planning scenario for ${project_name.toLowerCase()} in ${location}. All project claims, dates and relationships are invented for UI testing.`,
      stage,
      privilege_fit,
      privilege_fit_reason:
        privilege_fit === 'HIGH'
          ? 'Steam-intensive process and biomass capability suggest a potential fit. Requirements still need human verification.'
          : privilege_fit === 'MEDIUM'
            ? 'Potential application, subject to fuel, pressure and scope qualification.'
            : 'Technology or timing is unlikely to suit the current offering.',
      relationship_status,
      last_contact_date:
        contactDays == null ? null : iso(now - contactDays * day),
      recommended_action,
      why_now,
      first_detected: first,
      last_signal_date: last,
      created_at: first,
      updated_at: last
    })
    ;['Early investment concept', 'Expansion study announced', latest].forEach(
      (title, n) =>
        signals.push({
          id: `signal-${i + 1}-${n}`,
          project_id: id,
          external_key: `demo:${i}:${n}`,
          source_title: `MOCK — ${title}`,
          url: `https://example.com/boring-boiler/${id}/${n}`,
          source_type: [
            'BOI scenario',
            'Company announcement scenario',
            'EIA / project update scenario'
          ][n],
          published_date: n === 2 ? last : iso(now - (700 - n * 300 + i) * day),
          detected_at: n === 2 ? last : iso(now - (699 - n * 300 + i) * day),
          summary:
            n === 2
              ? latest
              : 'Invented historical signal for testing a persistent project timeline.',
          mock: true
        })
    )
    if (contactDays != null)
      humanActivities.push({
        id: `activity-${i}`,
        project_id: id,
        type: relationship_status === 'VISITED' ? 'Visited' : 'Contacted',
        note: 'Mock relationship history, not a real interaction.',
        occurred_at: iso(now - contactDays * day),
        created_at: first
      })
    if (i < 3)
      alerts.push({
        id: `alert-${i + 1}`,
        project_id: id,
        signal_id: `signal-${i + 1}-2`,
        type: ['STAGE_INCREASE', 'RELATIONSHIP_SIGNAL', 'PROJECT_REVIVED'][i],
        title: latest,
        status: 'OPEN',
        snoozed_until: null,
        created_at: last
      })
  })
  return upgradeStore({
    schemaVersion: 1,
    mock: true,
    companies,
    projects,
    signals,
    humanActivities,
    alerts
  })
}
