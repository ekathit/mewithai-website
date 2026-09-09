export function countStore(data) {
  return {
    schemaVersion: data.schemaVersion,
    companies: data.companies?.length || 0,
    projects: data.projects?.length || 0,
    signals: data.signals?.length || 0,
    alerts: data.alerts?.length || 0,
    contacts: data.myContacts?.length || 0,
    activities: data.humanActivities?.length || 0,
    mockCompanies: (data.companies || []).filter((c) => c.mock || c.dataOrigin === 'MOCK').length,
    mockProjects: (data.projects || []).filter((p) => p.mock || p.dataOrigin === 'MOCK').length,
    mockSignals: (data.signals || []).filter((s) => s.mock || s.dataOrigin === 'MOCK').length,
    mockAlerts: (data.alerts || []).filter((a) => a.mock || a.dataOrigin === 'MOCK').length,
    mockContacts: (data.myContacts || []).filter((c) => c.mock || c.dataOrigin === 'MOCK').length
  }
}
