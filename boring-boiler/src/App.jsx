import React, { useEffect, useRef, useState } from 'react'

import { STAGES, RELATIONSHIPS, PRODUCT_FAMILIES } from '../shared/intelligence.js'

const dataOrigin = (project) =>
  project.dataOrigin || (project.mock ? 'MOCK' : 'HISTORICAL_RESEARCH')
const originLabel = (project) =>
  dataOrigin(project) === 'HISTORICAL_RESEARCH'
    ? 'ข้อมูลวิจัยจริง'
    : dataOrigin(project)
const labels = {
  NONE: 'ยังไม่เคยติดต่อ',
  CONTACTED: 'เคยติดต่อ',
  VISITED: 'เคยเข้าเยี่ยม',
  ACTIVE: 'สัมพันธ์ต่อเนื่อง',
  WATCHING: 'เฝ้าติดตาม',
  DEVELOPING: 'กำลังพัฒนา',
  CONTACT_NOW: 'ควรติดต่อ',
  PROCUREMENT: 'Procurement',
  WON: 'ได้งาน',
  LOST: 'เสียงาน',
  DORMANT: 'เงียบไป',
  PROJECT_COMPLETED: 'Project completed',
  PLANT_OPERATING: 'Plant operating',
  EQUIPMENT_IDENTIFIED: 'ระบุ equipment แล้ว',
  MAINTENANCE_WINDOW: 'ช่วง maintenance',
  REPLACEMENT_OR_SPARES_OPPORTUNITY: 'โอกาส spares/replacement',
  SHUTDOWN_OR_PROCUREMENT: 'Shutdown / Procurement',
  NO_CHANGE: 'ไม่มีความเปลี่ยนแปลง',
  NEW_EQUIPMENT_EVIDENCE: 'พบ equipment evidence ใหม่',
  NEW_COMMERCIAL_TRIGGER: 'พบ commercial trigger ใหม่',
  CONTACT_PATH_IMPROVED: 'contact path ดีขึ้น',
  REACTIVATE: 'กลับมา active',
  HIGH: 'สูง',
  MEDIUM: 'กลาง',
  LOW: 'ต่ำ',
  UNKNOWN: 'ยังไม่ชัด',
  OPEN: 'เปิดอยู่',
  SNOOZED: 'พักไว้',
  DISMISSED: 'ปิดแล้ว',
  NEEDS_REVIEW: 'รอตรวจ',
  USEFUL_SIGNAL: 'สัญญาณมีประโยชน์',
  TOO_EARLY: 'เร็วเกินไป',
  TOO_LATE: 'ช้าเกินไป',
  NOISE: 'ไม่เกี่ยว',
  WRONG_FIT: 'ไม่ตรง fit',
  STAGE_INCREASE: 'Stage ขยับ',
  RELATIONSHIP_SIGNAL: 'สัญญาณสัมพันธ์',
  PROJECT_REVIVED: 'โครงการกลับมา',
  STAGE_CHANGE: 'เปลี่ยน stage',
  'Introduce Privilege': 'แนะนำ Privilege',
  'Follow up': 'ติดตามต่อ',
  'Confirm development scope': 'เช็ก scope โครงการ',
  'Watch for engineering appointment': 'รอข้อมูล engineer/EPC',
  'Qualify heat requirements': 'ถาม requirement ความร้อน',
  'Keep relationship warm': 'รักษาความสัมพันธ์',
  'Watch next budget cycle': 'รอรอบ budget ถัดไป',
  'Wait for project restart': 'รอ project กลับมา',
  'Confirm steam demand': 'เช็ก Steam demand',
  'Check next package': 'ดู package ถัดไป',
  'Maintain relationship': 'ดูแลความสัมพันธ์',
  'Archive learning': 'เก็บเป็นบทเรียน',
  WATCH: 'เฝ้าติดตาม',
  QUALIFY: 'สอบถาม/qualify',
  CHECK_NEXT_PACKAGE: 'เช็ก package ถัดไป',
  FOLLOW_UP: 'ติดตามต่อ',
  INTRODUCE: 'แนะนำ Privilege',
  BOILER_NEW: 'Boiler ใหม่',
  ESP: 'ESP',
  PRIVILEGE_AFTERMARKET: 'Privilege Aftermarket',
  MACKCHAIN: 'Mackchain',
  JOYROLL: 'Joyroll',
  DOUBLE_ARROW_BELT: 'Double Arrow Belt',
  DRB_BELT: 'DRB Belt',
  QADRI: 'QADRI',
  MAP_INSTALLED_BASE: 'Map installed base',
  SHUTDOWN: 'Shutdown',
  MAINTENANCE_TENDER: 'Maintenance tender',
  RECURRING_FAILURE: 'ปัญหาซ้ำ',
  EQUIPMENT_UPGRADE: 'Equipment upgrade',
  EXPANSION: 'Expansion',
  CAPACITY_INCREASE: 'เพิ่ม capacity',
  REFURBISHMENT: 'Refurbishment',
  RETROFIT: 'Retrofit',
  REPLACEMENT: 'Replacement',
  SPARE_PART_PROCUREMENT: 'Spare-part procurement',
  SUPPLIER_DISSATISFACTION: 'ไม่พอใจ supplier เดิม',
  PERFORMANCE_PROBLEM: 'Performance problem',
  EMISSION_ISSUE: 'Emission issue',
  EQUIPMENT_AGING_WITH_EVIDENCE: 'equipment เก่า + มี evidence',
  MATERIAL_CHANGE: 'เปลี่ยน material',
  NEW_MATERIAL_HANDLING_PACKAGE: 'material-handling package ใหม่'
}
const routeLabels = {
  DIRECT_CONTACT: 'ติดต่อโดยตรง',
  CONTACT_MY_CONTACT_FIRST: 'ติดต่อคนที่รู้จักก่อน',
  DIRECT_OR_COLD_APPROACH: 'ติดต่อโดยตรง / cold approach',
  CONTACT_MY_CONTACT: 'ถามคนที่รู้จัก',
  RESEARCH_CONTACT_PATH: 'หา contact path ก่อน',
  NONE: 'ยังไม่ต้องติดต่อ'
}
const activityLabels = {
  Contacted: 'ติดต่อแล้ว',
  Called: 'โทรคุย',
  Emailed: 'ส่งอีเมล',
  Visited: 'เข้าเยี่ยม',
  Meeting: 'ประชุม',
  Note: 'Note'
}
const label = (value) =>
  labels[value] ||
  (/^[A-Z0-9_]+$/.test(value) ? value.toLowerCase().replaceAll('_', ' ') : value)
const date = (value) =>
  value
    ? new Date(value).toLocaleDateString('th-TH', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      })
    : 'ยังไม่มี'
const displayDate = (value) =>
  value
    ? new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        timeZone: 'Asia/Bangkok'
      }).format(new Date(value))
    : null
const validTime = (value) => {
  const time = value ? Date.parse(value) : NaN
  return Number.isFinite(time) ? time : null
}
function latestDataUpdate(data) {
  const scanTime = validTime(data.monitoring?.last_successful_scan_at)
  if (scanTime)
    return {
      value: data.monitoring.last_successful_scan_at,
      source: 'monitoring.last_successful_scan_at'
    }
  const candidates = [
    ...data.projects.flatMap((p) => [p.updated_at, p.created_at]),
    ...data.signals.flatMap((s) => [s.last_updated_at, s.detected_at])
  ]
    .map((value) => ({ value, time: validTime(value) }))
    .filter((candidate) => candidate.time !== null)
    .sort((a, b) => b.time - a.time)
  if (!candidates.length) return null
  return {
    value: candidates[0].value,
    source: 'latest project/signal operational timestamp'
  }
}
const openAlert = (a) =>
  a.status === 'OPEN' ||
  (a.status === 'SNOOZED' && new Date(a.snoozed_until).getTime() <= Date.now())
function since(value) {
  if (!value) return 'ยังไม่มี'
  const days = Math.max(
    0,
    Math.floor((Date.now() - Date.parse(value)) / 86400000)
  )
  return days === 0
    ? 'วันนี้'
    : days < 30
      ? `${days} วันก่อน`
      : `${Math.floor(days / 30)} เดือนก่อน`
}
async function api(url, body, method = 'POST') {
  const response = await fetch(`/api${url}`, {
    credentials: 'same-origin',
    ...(body === undefined
      ? {}
      : {
          method,
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        })
  })
  const result = await response.json()
  if (!response.ok) {
    const error = new Error(result.error || 'Request failed')
    error.status = response.status
    throw error
  }
  return result
}
function Badge({ value }) {
  return (
    <span className={`badge badge-${value.toLowerCase()}`}>{label(value)}</span>
  )
}
function Empty({ title, children }) {
  return (
    <div className="empty">
      <span>◎</span>
      <h3>{title}</h3>
      <p>{children}</p>
    </div>
  )
}
function Login({ onLogin, authMode }) {
  const productionAuth = authMode === 'supabase',
    [email, setEmail] = useState(''),
    [password, setPassword] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false)
  return (
    <main className="login">
      <div className="login-card">
        <div className="brand-symbol">
          b<span>°</span>
        </div>
        <p className="eyebrow">PRIVATE INDUSTRIAL INTELLIGENCE</p>
        <h1>Boring Boiler</h1>
        <p className="login-tagline">
          We watch boring things
          <br />
          until they become exciting.
        </p>
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            setBusy(true)
            setError('')
            try {
              await api('/login', productionAuth ? { email, password } : { password })
              await onLogin()
            } catch (err) {
              setError(err.message)
            } finally {
              setBusy(false)
            }
          }}
        >
          {productionAuth && (
            <>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </>
          )}
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button className="primary" disabled={busy}>
            {busy ? 'กำลังเปิด…' : 'Login →'}
          </button>
        </form>
        <p className="fine-print">
          Private internal workspace · ข้อมูลภายในเท่านั้น
          <br />
          {productionAuth
            ? 'No public signup · เฉพาะบัญชีที่ได้รับสิทธิ์'
            : 'Local development · ตั้งรหัสผ่านไว้ที่ boring-boiler/.env.local'}
        </p>
      </div>
      <p className="login-footer">
        AI watches time. Human builds relationships.
      </p>
    </main>
  )
}
const PROJECT_PAGE_SIZE = 20
function ProjectTable({ projects, data, onOpen }) {
  const [page, setPage] = useState(1)
  useEffect(() => {
    setPage(1)
  }, [projects.length])
  if (!projects.length)
    return (
      <Empty title={data.projects.length ? 'ไม่พบโครงการ' : 'ยังไม่มีโครงการจริงในระบบ'}>
        {data.projects.length
          ? 'ลองค้นคำอื่น หรือเปลี่ยน stage'
          : 'Boring Boiler จะเริ่มมีข้อมูลหลังจาก Historical Research หรือ Weekly Scan ครั้งแรก'}
      </Empty>
    )
  const pageCount = Math.max(1, Math.ceil(projects.length / PROJECT_PAGE_SIZE)),
    currentPage = Math.min(page, pageCount),
    start = (currentPage - 1) * PROJECT_PAGE_SIZE,
    visibleProjects = projects.slice(start, start + PROJECT_PAGE_SIZE)
  return (
    <>
      <div className="table-wrap">
        <table>
        <thead>
          <tr>
            <th>บริษัท / โครงการ</th>
            <th>Stage</th>
            <th>ทำไมต้องดู / signal ล่าสุด</th>
            <th>ความสัมพันธ์</th>
            <th>ติดต่อล่าสุด</th>
          </tr>
        </thead>
        <tbody>
          {visibleProjects.map((p) => {
            const c = data.companies.find((c) => c.id === p.company_id),
              signal = data.signals
                .filter((s) => s.project_id === p.id)
                .sort((a, b) => b.detected_at.localeCompare(a.detected_at))[0]
            return (
              <tr key={p.id}>
                <td>
                  <button className="project-link" onClick={() => onOpen(p.id)}>
                    {c.name}
                    <span>{p.project_name}</span>
                  </button>
                </td>
                <td>
                  <Badge value={p.stage} />
                </td>
                <td className="signal-cell">
                  <p>{p.recommended_action}</p>
                  <span>{signal?.summary || 'ยังไม่มี signal'}</span>
                  <small>{date(p.last_signal_date)}</small>
                </td>
                <td>
                  <Badge value={p.relationship_status} />
                </td>
                <td className="nowrap">{since(p.last_contact_date)}</td>
              </tr>
            )
          })}
        </tbody>
        </table>
      </div>
      {pageCount > 1 && (
        <nav className="pagination" aria-label="แบ่งหน้าโครงการ">
          <button
            className="text-button"
            disabled={currentPage === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            ←
          </button>
          {Array.from({ length: pageCount }, (_, index) => index + 1).map((n) => (
            <button
              key={n}
              className={n === currentPage ? 'selected' : ''}
              aria-current={n === currentPage ? 'page' : undefined}
              onClick={() => setPage(n)}
            >
              {n}
            </button>
          ))}
          <button
            className="text-button"
            disabled={currentPage === pageCount}
            onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
          >
            →
          </button>
        </nav>
      )}
    </>
  )
}
function Actions({ project, onOpen, mutate, busy }) {
  return (
    <div className="actions">
      <button className="primary" onClick={() => onOpen(project.id)}>
        ดูโครงการ <span>↗</span>
      </button>
      <button
        disabled={busy}
        onClick={() =>
          mutate(
            `/projects/${project.id}/activities`,
            { type: 'Contacted', note: 'บันทึกว่าติดต่อจากหน้า briefing แล้ว' },
            'POST',
            'บันทึกการติดต่อแล้ว และปิด alert ที่เกี่ยวข้อง'
          )
        }
      >
        ✓ บันทึกว่าติดต่อแล้ว
      </button>
      <button
        disabled={busy}
        onClick={() =>
          mutate(
            `/projects/${project.id}/snooze`,
            { days: 7 },
            'POST',
            'พัก alert ไว้ 7 วัน'
          )
        }
      >
        ◷ พัก 7 วัน
      </button>
    </div>
  )
}
function Dashboard({ data, onOpen, mutate, busy, showStage }) {
  const update = latestDataUpdate(data),
    latestUpdateText = update
      ? `Latest update on ${displayDate(update.value)}`
      : 'Latest update unavailable'
  const attention = data.projects.filter(
    (p) =>
      p.stage === 'CONTACT_NOW' &&
      data.alerts.some((a) => a.project_id === p.id && openAlert(a))
  )
  const today = new Date().toLocaleDateString('th-TH', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
  return (
    <>
      <div className="page-heading">
        <p className="eyebrow">
          BRIEFING เช้านี้ <span> / {today}</span>
        </p>
        <h1>สวัสดี เอกทิศ</h1>
        <p className="intro">
          {attention.length ? (
            <>
              <strong>
                มี {attention.length} เรื่องที่ควรดูวันนี้
              </strong>{' '}
            </>
          ) : (
            'ตอนนี้ยังไม่มีเรื่องเร่งด่วน ปล่อยให้เรื่อง boring เดินต่อไปก่อน'
          )}
        </p>
      </div>
      <section aria-labelledby="attention-title">
        <div className="section-heading">
          <h2 id="attention-title">
            <i className="live-dot" /> ควรดูวันนี้{' '}
            <span className="count">{attention.length}</span>
          </h2>
          <span>มีเหตุผลพอให้เริ่มคุยกับลูกค้า</span>
        </div>
        <div className="attention-grid">
          {attention.map((p) => {
            const c = data.companies.find((c) => c.id === p.company_id),
              alerts = data.alerts.filter(
                (a) => a.project_id === p.id && openAlert(a)
              )
            return (
              <article className="attention-card" key={p.id}>
                <div className="card-top">
                  <span className="eyebrow hot">ควรติดต่อ</span>
                  <span className="fine-print">
                    {since(alerts[0].created_at)}
                  </span>
                </div>
                <h3>{c.name}</h3>
                <p className="project-subtitle">{p.project_name}</p>
                <div className="new-signal">
                  <span>↗ SIGNAL ใหม่</span>
                  <p>{alerts[0].title}</p>
                </div>
                <div className="card-meta">
                  <div>
                    <small>Privilege fit</small>
                    <Badge value={p.privilege_fit} />
                  </div>
                  <div>
                    <small>ความสัมพันธ์</small>
                    <Badge value={p.relationship_status} />
                  </div>
                  <div>
                    <small>ติดต่อล่าสุด</small>
                    <span>{since(p.last_contact_date)}</span>
                  </div>
                </div>
                <div className="why">
                  <h4>WHY NOW</h4>
                  <p>{p.why_now}</p>
                </div>
                <div className="recommend">
                  <small>RECOMMENDED ACTION</small>
                  <strong>
                    {p.recommended_action} <span>→</span>
                  </strong>
                </div>
                <Actions
                  project={p}
                  onOpen={onOpen}
                  mutate={mutate}
                  busy={busy}
                />
              </article>
            )
          })}
        </div>
        {!attention.length && (
          <Empty title={data.projects.length ? 'ตอนนี้ไม่มีเรื่องเร่งด่วน' : 'ยังไม่มีโครงการจริงในระบบ'}>
            {data.projects.length
              ? 'โครงการยังอยู่บน radar รอดูความคืบหน้าใหม่ใน Alerts'
              : 'Boring Boiler จะเริ่มมีข้อมูลหลังจาก Historical Research หรือ Weekly Scan ครั้งแรก'}
          </Empty>
        )}
      </section>
      <section className="radar" aria-labelledby="radar-title">
        <div className="section-heading">
          <h2 id="radar-title">บน radar</h2>
          <span>เก็บภาพระยะยาวไว้แบบไม่ต้องรีบ</span>
        </div>
        <div className="radar-counts">
          {[
            ['CONTACT_NOW', '🔥'],
            ['DEVELOPING', '◉'],
            ['WATCHING', '◎'],
            ['DORMANT', '☾']
          ].map(([stage, icon]) => (
            <button
              key={stage}
              className={stage === 'CONTACT_NOW' ? 'radar-hot' : ''}
              onClick={() => showStage(stage)}
            >
              <span>
                {icon} {label(stage)}
              </span>
              <strong>
                {data.projects.filter((p) => p.stage === stage).length}
              </strong>
            </button>
          ))}
        </div>
        <div className="table-heading">
          <p>
            <strong>{data.projects.length} โครงการจริงที่กำลังติดตาม</strong>
            <span>· historical research และ future live monitoring เท่านั้น</span>
            <span>· {latestUpdateText}</span>
          </p>
          <button className="text-button" onClick={() => showStage('ALL')}>
            ดูทุกโครงการ →
          </button>
        </div>
        <ProjectTable projects={data.projects} data={data} onOpen={onOpen} />
      </section>
    </>
  )
}
function Projects({ data, onOpen, filter, setFilter }) {
  const [query, setQuery] = useState('')
  const projects = data.projects.filter(
    (p) => {
      const company = data.companies.find((c) => c.id === p.company_id)
      return (
        (filter === 'ALL' || p.stage === filter) &&
        `${company.name} ${(company.aliases || []).join(' ')} ${p.project_name} ${p.location} ${p.industry}`
          .toLowerCase()
          .includes(query.toLowerCase())
      )
    }
  )
  return (
    <>
      <div className="page-heading">
        <p className="eyebrow">มองโครงการระยะยาว</p>
        <h1>โครงการ</h1>
        <p className="intro">โครงการอยู่ยาว Signal ค่อยๆ ต่อภาพให้ชัดขึ้น</p>
      </div>
      <div className="toolbar">
        <input
          aria-label="ค้นหาโครงการ"
          placeholder="ค้นบริษัท โครงการ จังหวัด alias…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label="กรอง stage โครงการ"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="ALL">ทุก stage</option>
          {STAGES.map((s) => (
            <option key={s} value={s}>
              {label(s)}
            </option>
          ))}
        </select>
        <span>{projects.length} โครงการ</span>
      </div>
      <ProjectTable projects={projects} data={data} onOpen={onOpen} />
    </>
  )
}
function Alerts({ data, onOpen, mutate, busy }) {
  const [tab, setTab] = useState('OPEN')
  const alerts = data.alerts.filter((a) =>
    tab === 'OPEN'
      ? openAlert(a)
      : tab === 'SNOOZED'
        ? a.status === 'SNOOZED' && !openAlert(a)
        : a.status === 'DISMISSED'
  )
  return (
    <>
      <div className="page-heading">
        <p className="eyebrow">เหตุผลที่ควรดู</p>
        <h1>Alerts</h1>
        <p className="intro">มีความคืบหน้าที่ควรตัดสินใจว่าจะทำอะไรต่อ</p>
      </div>
      <div className="tabs" aria-label="สถานะ alert">
        {['OPEN', 'SNOOZED', 'DISMISSED'].map((s) => (
          <button
            key={s}
            aria-pressed={s === tab}
            className={s === tab ? 'selected' : ''}
            onClick={() => setTab(s)}
          >
            {s === 'OPEN' ? 'ควรดู' : label(s)}{' '}
            <span>
              {
                data.alerts.filter((a) =>
                  s === 'OPEN'
                    ? openAlert(a)
                    : s === 'SNOOZED'
                      ? a.status === s && !openAlert(a)
                      : a.status === s
                ).length
              }
            </span>
          </button>
        ))}
      </div>
      {alerts.length ? (
        <div className="alert-list">
          {alerts.map((a) => {
            const p = data.projects.find((p) => p.id === a.project_id),
              c = data.companies.find((c) => c.id === p.company_id)
            return (
              <article className="alert-card" key={a.id}>
                <div className="alert-icon">↗</div>
                <div className="alert-content">
                  <p className="eyebrow">
                    {label(a.type)} · {date(a.created_at)}
                  </p>
                  <h2>{c.name}</h2>
                  <p>{a.title}</p>
                  <p className="muted">{p.why_now}</p>
                  <strong className="next-action">
                    ต่อไป: {label(p.recommended_action)}
                  </strong>
                  {tab === 'SNOOZED' && (
                    <p className="fine-print">
                      กลับมาอีกครั้ง {date(a.snoozed_until)}
                    </p>
                  )}
                  <div className="actions">
                    <button className="primary" onClick={() => onOpen(p.id)}>
                      ดูโครงการ ↗
                    </button>
                    {tab === 'OPEN' ? (
                      <>
                        <select
                          aria-label={`พัก alert ${c.name}`}
                          disabled={busy}
                          value=""
                          onChange={(e) =>
                            mutate(
                              `/alerts/${a.id}`,
                              {
                                action: 'snooze',
                                days: Number(e.target.value)
                              },
                              'PATCH',
                            'พัก alert แล้ว'
                            )
                          }
                        >
                          <option value="" disabled>
                            พักไว้…
                          </option>
                          <option value="1">1 วัน</option>
                          <option value="7">7 วัน</option>
                          <option value="30">30 วัน</option>
                        </select>
                        <button
                          disabled={busy}
                          onClick={() =>
                            mutate(
                              `/alerts/${a.id}`,
                              { action: 'dismiss' },
                              'PATCH',
                                'ปิด alert แล้ว'
                            )
                          }
                        >
                          ปิด
                        </button>
                      </>
                    ) : (
                      <button
                        disabled={busy}
                        onClick={() =>
                          mutate(
                            `/alerts/${a.id}`,
                            { action: 'reopen' },
                            'PATCH',
                          'เปิด alert กลับมาแล้ว'
                          )
                        }
                      >
                        เปิดกลับมา
                      </button>
                    )}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <Empty
          title={`ไม่มี alert สถานะ${tab === 'OPEN' ? 'ควรดู' : label(tab)}`}
        >
          ถ้ามีความคืบหน้าใหม่จะมาอยู่ตรงนี้ ตอนนี้ยังไม่ได้ต่อ monitoring
          อัตโนมัติ
        </Empty>
      )}
    </>
  )
}
function Drawer({ id, data, close, mutate, busy, notice }) {
  const dialog = useRef(null),
    p = data.projects.find((p) => p.id === id),
    c = data.companies.find((c) => c.id === p.company_id)
  const projectContacts = p.contacts || {},
    responsible = projectContacts.responsible_person,
    myContacts = (projectContacts.my_contact_ids || [])
      .map((id) => data.myContacts?.find((contact) => contact.id === id))
      .filter(Boolean),
    draft = projectContacts.outreach_draft,
    installedBase = p.intelligence?.installed_base || {},
    productFits = PRODUCT_FAMILIES.map((family) =>
      (installedBase.product_fits || []).find(
        (fit) => fit.product_family === family
      ) || {
        product_family: family,
        fit: 'UNKNOWN',
        confidence: null,
        reason:
          'ยังไม่มี evidence ยืนยัน installed equipment หรือ commercial trigger สำหรับ product family นี้',
        relevant_equipment: null,
        application: null,
        commercial_trigger: 'UNKNOWN',
        recommended_timing: 'WATCH',
        last_evaluated_at: null
      }
    )
  const [stage, setStage] = useState(p.stage),
    [relationship, setRelationship] = useState(p.relationship_status),
    [type, setType] = useState('Called'),
    [note, setNote] = useState(''),
    [occurred, setOccurred] = useState('')
  useEffect(() => {
    const el = dialog.current,
      previous = document.activeElement
    el.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      el.close()
      document.body.style.overflow = ''
      previous?.focus()
    }
  }, [])
  useEffect(() => {
    setStage(p.stage)
    setRelationship(p.relationship_status)
  }, [p.stage, p.relationship_status])
  const signals = data.signals
    .filter((s) => s.project_id === id)
    .sort((a, b) =>
      (b.published_date || b.detected_at).localeCompare(
        a.published_date || a.detected_at
      )
    )
  const activities = data.humanActivities
    .filter((a) => a.project_id === id)
    .sort((a, b) => b.occurred_at.localeCompare(a.occurred_at))
  return (
    <dialog
      className="drawer"
      ref={dialog}
      aria-labelledby="drawer-title"
      onCancel={close}
      onClick={(e) => {
        if (
          e.target === dialog.current &&
          e.clientX < dialog.current.getBoundingClientRect().left
        )
          close()
      }}
    >
      <div className="drawer-top">
        <span className="eyebrow">
          PROJECT DOSSIER · {originLabel(p)}
          {p.researchReviewStatus ? ` · ${label(p.researchReviewStatus)}` : ''}
        </span>
        <button
          className="icon-button"
          aria-label="ปิดรายละเอียดโครงการ"
          onClick={close}
          autoFocus
        >
          ✕
        </button>
      </div>
      <div className="drawer-body">
        {notice && (
          <p
            className={notice.error ? 'drawer-notice error' : 'drawer-notice'}
            role={notice.error ? 'alert' : 'status'}
          >
            {notice.message}
          </p>
        )}
        <Badge value={p.stage} />
        <h2 id="drawer-title">{c.name}</h2>
        <p className="drawer-project">{p.project_name}</p>
        <p className="muted">
          {p.location}, Thailand · {p.industry}
        </p>
        <p>{p.description}</p>
        <div className="drawer-why">
          <h3>ทำไมเรื่องนี้น่าสนใจ</h3>
          <p>{p.why_now}</p>
          <small>RECOMMENDED ACTION</small>
          <strong>{label(p.recommended_action)} →</strong>
          <p className="fine-print">
            {p.mock
              ? 'ข้อมูล demo · ยังไม่มี AI analysis'
              : 'บันทึกจาก historical research · ยังไม่มี AI analysis'}
          </p>
          {!p.mock && (
            <p className="fine-print">
              นำเข้าจาก historical research · สถานะ review:{' '}
              {label(p.researchReviewStatus || 'NEEDS_REVIEW')}
            </p>
          )}
        </div>
        <section>
          <h3>
            Privilege Biksons Boiler fit <Badge value={p.privilege_fit} />
          </h3>
          <p className="muted">{p.privilege_fit_reason}</p>
        </section>
        <section>
          <h3>โอกาสสินค้าอื่น</h3>
          <p className="muted">
            Installed base status:{' '}
            {label(installedBase.status || 'UNKNOWN')} · Product fit แต่ละตัวแยกกัน
          </p>
          <div className="review-policy">
            <span>Aftermarket potential: {label(installedBase.aftermarket_potential || 'UNKNOWN')}</span>
            <span>Review ประมาณทุก {installedBase.review_interval_days || 180} วัน</span>
            <span>Next review: {date(installedBase.next_installed_base_review_at)}</span>
            <span>Last outcome: {installedBase.last_review_outcome ? label(installedBase.last_review_outcome) : 'ยังไม่เคย review'}</span>
          </div>
          <div className="product-fit-grid">
            {productFits.map((fit) => (
              <article className="product-fit-card" key={fit.product_family}>
                <div>
                  <strong>{label(fit.product_family)}</strong>
                  <Badge value={fit.fit || 'UNKNOWN'} />
                </div>
                <p>{fit.reason || 'ยังไม่มี evidence สำหรับ product family นี้'}</p>
                <dl>
                  <dt>Equipment/Application</dt>
                  <dd>
                    {[fit.relevant_equipment, fit.application]
                      .filter(Boolean)
                      .join(' · ') || 'UNKNOWN'}
                  </dd>
                  <dt>Commercial trigger</dt>
                  <dd>{fit.commercial_trigger === 'NONE' ? 'ไม่มี trigger' : label(fit.commercial_trigger || 'UNKNOWN')}</dd>
                  <dt>Timing</dt>
                  <dd>{fit.recommended_timing === 'NONE' ? 'ยังไม่ต้องทำอะไร' : label(fit.recommended_timing || 'WATCH')}</dd>
                  <dt>Last evaluated</dt>
                  <dd>{date(fit.last_evaluated_at)}</dd>
                </dl>
              </article>
            ))}
          </div>
          <p className="fine-print">
            Belt, roller/idler/pulley, chain, QADRI spares และ Boiler aftermarket แยก fit กัน ไม่สรุปข้าม product family
          </p>
        </section>
        <section>
          <h3>คนที่เกี่ยวข้อง</h3>
          <div className="contact-grid">
            <article>
              <small>ผู้รับผิดชอบโครงการ</small>
              {responsible ? (
                <>
                  <strong>{responsible.name}</strong>
                  <span>{responsible.role}</span>
                  <p>{responsible.company || c.name}</p>
                  <p className="fine-print">
                    Confidence: {label(responsible.confidence || 'UNKNOWN')}
                  </p>
                </>
              ) : (
                <p className="empty-line">— ยังไม่มี —</p>
              )}
            </article>
            <article>
              <small>คนที่ผมรู้จัก</small>
              {myContacts.length ? (
                myContacts.map((contact) => (
                  <div className="mini-contact" key={contact.id}>
                    <strong>{contact.name}</strong>
                    <span>{contact.position || 'ตำแหน่งยังไม่ทราบ'}</span>
                    <p>
                      ระดับความสัมพันธ์:{' '}
                      {label(contact.relationship_level || 'KNOW')}
                    </p>
                    <p className="fine-print">
                      ติดต่อล่าสุด: {date(contact.last_contact_date)}
                    </p>
                  </div>
                ))
              ) : (
                <p className="empty-line">— ยังไม่มี —</p>
              )}
            </article>
          </div>
          <div className="route-box">
            <small>เส้นทางที่แนะนำ</small>
            <strong>
              {routeLabels[projectContacts.relationship_route] ||
                'หา contact path ก่อน'}
            </strong>
            <p>{projectContacts.route_reason}</p>
          </div>
          {draft ? (
            <div className="draft-box">
              <small>ร่างข้อความ</small>
              <p>{draft.body}</p>
              <p className="fine-print">
                Draft เท่านั้น · ยังไม่ส่งข้อความ · Channel:{' '}
                {draft.channel || 'SHORT_MESSAGE'}
              </p>
            </div>
          ) : (
            <p className="fine-print">
              ยังไม่มี draft เพราะ project นี้ยังไม่ผ่านเกณฑ์ human contact
            </p>
          )}
        </section>
        <section>
          <h3>โครงการและความสัมพันธ์</h3>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              mutate(
                `/projects/${id}`,
                { stage, relationship_status: relationship },
                'PATCH',
                'อัปเดตโครงการแล้ว'
              )
            }}
          >
            <div className="form-grid">
              <label>
                Stage ปัจจุบัน
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                >
                  {STAGES.map((s) => (
                    <option key={s} value={s}>
                      {label(s)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                ความสัมพันธ์
                <select
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                >
                  {RELATIONSHIPS.map((s) => (
                    <option key={s} value={s}>
                      {label(s)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <p className="fine-print">
              ติดต่อล่าสุด: {date(p.last_contact_date)} · พบครั้งแรก:{' '}
              {date(p.first_detected)}
            </p>
            <button
              disabled={
                busy ||
                (stage === p.stage && relationship === p.relationship_status)
              }
            >
              บันทึกโครงการ
            </button>
          </form>
        </section>
        <section>
          <h3>
            Timeline <span className="count">{signals.length}</span>
          </h3>
          <div className="timeline">
            {signals.map((s) => (
              <article key={s.id}>
                <span className="timeline-dot" />
                <p className="eyebrow">
                  {s.published_date
                    ? date(s.published_date)
                    : 'ไม่พบ publication date'}
                </p>
                <h4>{s.source_title}</h4>
                <p>{s.summary}</p>
                <details>
                  <summary>รายละเอียด source ↗</summary>
                  <dl>
                    <dt>Type</dt>
                    <dd>{s.source_type}</dd>
                    <dt>Published</dt>
                    <dd>
                      {s.published_date
                        ? date(s.published_date)
                        : 'ไม่พบ publication date'}
                    </dd>
                    <dt>Detected</dt>
                    <dd>{date(s.detected_at)}</dd>
                  </dl>
                  <a href={s.url} target="_blank" rel="noreferrer">
                    {s.mock
                      ? 'Source ตัวอย่าง (example.com)'
                      : 'เปิด source'}{' '}
                    ↗
                  </a>
                  {s.mock && (
                    <p className="fine-print">
                      เป็น source สมมติสำหรับทดสอบ UI ไม่ใช่ evidence จริง
                    </p>
                  )}
                </details>
              </article>
            ))}
          </div>
        </section>
        <section>
          <h3>กิจกรรมกับลูกค้า</h3>
          <p className="muted">
            จด context สั้นๆ ตอนนี้ จะช่วยให้ follow-up รอบหน้าคมขึ้น
          </p>
          <form
            className="activity-form"
            onSubmit={async (e) => {
              e.preventDefault()
              const ok = await mutate(
                `/projects/${id}/activities`,
                {
                  type,
                  note,
                  ...(occurred
                    ? { occurred_at: new Date(occurred).toISOString() }
                    : {})
                },
                'POST',
                'บันทึกกิจกรรมแล้ว'
              )
              if (ok) {
                setNote('')
                setOccurred('')
              }
            }}
          >
            <div className="form-grid">
              <label>
                กิจกรรม
                <select value={type} onChange={(e) => setType(e.target.value)}>
                  {[
                    'Contacted',
                    'Called',
                    'Emailed',
                    'Visited',
                    'Meeting',
                    'Note'
                  ].map((t) => (
                    <option key={t} value={t}>
                      {activityLabels[t]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                เวลา (เว้นว่าง = ตอนนี้)
                <input
                  type="datetime-local"
                  value={occurred}
                  onChange={(e) => setOccurred(e.target.value)}
                />
              </label>
            </div>
            <label htmlFor="activity-note">เกิดอะไรขึ้น</label>
            <textarea
              id="activity-note"
              required
              maxLength={2000}
              rows={3}
              placeholder="คุยกับใคร มีอะไรที่ควรจำไว้"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <button className="primary" disabled={busy || !note.trim()}>
              บันทึกกิจกรรม
            </button>
            <p className="fine-print">
              กิจกรรมที่เป็นการติดต่อจะปิด alert เก่าที่เกี่ยวข้อง ส่วน Note
              จะไม่เปลี่ยนวันติดต่อหรือสถานะ alert
            </p>
          </form>
          <div className="activity-history">
            {activities.map((a) => (
              <article key={a.id}>
                <div>
                  <strong>{a.type}</strong>
                  <span>{date(a.occurred_at)}</span>
                </div>
                <p>{a.note}</p>
              </article>
            ))}
            {!activities.length && (
              <p className="muted">ยังไม่มีกิจกรรมกับลูกค้า</p>
            )}
          </div>
        </section>
      </div>
    </dialog>
  )
}
function Settings({ data, authMode }) {
  return (
    <>
      <div className="page-heading">
        <p className="eyebrow">ตั้งค่า workspace</p>
        <h1>ตั้งค่า</h1>
        <p className="intro">ใช้งานคนเดียว เป็น private workspace สำหรับดูโครงการระยะยาว</p>
      </div>
      <div className="settings-grid">
        <section className="settings-card">
          <h2>Workspace</h2>
          <dl>
            <dt>ผู้ใช้หลัก</dt>
            <dd>Ekathit</dd>
            <dt>การเข้าใช้งาน</dt>
            <dd>{authMode === 'supabase' ? 'Supabase Auth · allow-list' : 'Local password · session 8 ชั่วโมง'}</dd>
            <dt>Environment</dt>
            <dd>{authMode === 'supabase' ? 'Private production' : 'Local development'}</dd>
            <dt>ข้อมูล</dt>
            <dd>
              {data.projects.filter((p) => p.dataOrigin === 'HISTORICAL_RESEARCH').length} historical research ·{' '}
              {data.projects.filter((p) => p.dataOrigin === 'LIVE').length} live · schema v{data.schemaVersion}
            </dd>
            <dt>Installed-base review</dt>
            <dd>
              60 วัน: {data.projects.filter((p) => p.intelligence?.installed_base?.review_interval_days === 60).length} ·{' '}
              90 วัน: {data.projects.filter((p) => p.intelligence?.installed_base?.review_interval_days === 90).length} ·{' '}
              180 วัน: {data.projects.filter((p) => p.intelligence?.installed_base?.review_interval_days === 180).length}
            </dd>
            <dt>จังหวะ monitoring</dt>
            <dd>ทุก {data.monitoring?.cadence_days || 7} วัน · ยังไม่เปิด automation</dd>
            <dt>Scan ล่าสุด</dt>
            <dd>{data.monitoring?.last_successful_scan_at ? date(data.monitoring.last_successful_scan_at) : 'ยังไม่เคย scan อัตโนมัติ'}</dd>
            <dt>Scan ถัดไป</dt>
            <dd>{data.monitoring?.next_scheduled_scan_at ? date(data.monitoring.next_scheduled_scan_at) : 'รอตั้งค่าในรอบถัดไป'}</dd>
          </dl>
          <p>
            ข้อมูลเก็บใน <code>boring-boiler/.local/data.json</code>
            ถ้า restart server ข้อมูลยังอยู่ แต่ต้อง login ใหม่
          </p>
        </section>
        <section className="settings-card">
          <h2>Backup / Export</h2>
          <p>Export ข้อมูล operational ทั้งหมดเป็น JSON ได้จาก server หลัง login แล้วเท่านั้น</p>
          <a className="export-link" href="/api/export">Download JSON export ↗</a>
        </section>
        <section className="settings-card">
          <h2>Connections</h2>
          <p>ส่วนเชื่อมต่อเหล่านี้ยังปิดไว้สำหรับ local pilot นี้</p>
          {[
            'Internet collectors',
            'AI analysis',
            'LINE notifications',
            'Email delivery'
          ].map((t) => (
            <div className="integration" key={t}>
              <span>{t}</span>
              <span className="badge">ยังไม่เชื่อมต่อ</span>
            </div>
          ))}
          <p className="fine-print">
            ยังไม่มี external API call หรือการส่งข้อความอัตโนมัติ
          </p>
        </section>
      </div>
    </>
  )
}
export default function App() {
  const [data, setData] = useState(null),
    [loading, setLoading] = useState(true),
    [page, setPage] = useState('Dashboard'),
    [selected, setSelected] = useState(null),
    [filter, setFilter] = useState('ALL'),
    [busy, setBusy] = useState(false),
    [notice, setNotice] = useState(null),
    [initialError, setInitialError] = useState(''),
    [authMode, setAuthMode] = useState('local-password'),
    [userEmail, setUserEmail] = useState('')
  const mutationLock = useRef(false)
  async function load() {
    const result = await api('/data')
    setData(result)
    setInitialError('')
    const session = await api('/session', undefined, 'GET')
    setAuthMode(session.authMode || 'local-password')
    setUserEmail(session.email || '')
  }
  useEffect(() => {
    api('/session', undefined, 'GET')
      .then((session) => {
        setAuthMode(session.authMode || 'local-password')
        setUserEmail(session.email || '')
        return session.authenticated ? load() : null
      })
      .catch((err) => setInitialError(err.message))
      .finally(() => setLoading(false))
  }, [])
  // Refresh eligibility as snoozes expire, without background collectors.
  useEffect(() => {
    const timer = setInterval(() => setData((d) => (d ? { ...d } : d)), 60000)
    return () => clearInterval(timer)
  }, [])
  useEffect(() => {
    if (!notice || notice.error) return
    const timer = setTimeout(() => setNotice(null), 5000)
    return () => clearTimeout(timer)
  }, [notice])
  async function mutate(url, body, method, message) {
    if (mutationLock.current) return false
    mutationLock.current = true
    setBusy(true)
    try {
      setData(await api(url, body, method))
      setNotice({ message })
      return true
    } catch (err) {
      if (err.status === 401) {
        setSelected(null)
        setData(null)
      }
      setNotice({ message: err.message, error: true })
      return false
    } finally {
      mutationLock.current = false
      setBusy(false)
    }
  }
  if (loading) return <main className="loading">กำลังเตรียม briefing…</main>
  if (initialError)
    return (
      <main className="login">
        <div className="login-card">
          <h1>เปิด workspace ไม่ได้</h1>
          <p role="alert">{initialError}</p>
          <button onClick={() => location.reload()}>ลองใหม่</button>
        </div>
      </main>
    )
  if (!data) return <Login onLogin={load} authMode={authMode} />
  const onOpen = (id) => setSelected(id),
    alertCount = data.alerts.filter(openAlert).length
  return (
    <div className="shell">
      <aside className="sidebar">
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault()
            setPage('Dashboard')
          }}
        >
          <div className="brand-symbol">
            b<span>°</span>
          </div>
          <span>
            BORING
            <br />
            BOILER<small>PRIVATE WORKSPACE</small>
          </span>
        </a>
        <nav aria-label="Main navigation">
          {[
            ['Dashboard', '▦', 'แดชบอร์ด'],
            ['Projects', '▤', 'โครงการ'],
            ['Alerts', '♧', 'Alerts'],
            ['Settings', '⚙', 'ตั้งค่า']
          ].map(([name, icon, display]) => (
            <button
              key={name}
              aria-current={page === name ? 'page' : undefined}
              className={page === name ? 'active' : ''}
              onClick={() => setPage(name)}
            >
              <span className="nav-icon">{icon}</span>
              {display}
              {name === 'Alerts' && alertCount > 0 && (
                <span className="nav-count">{alertCount}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <p>
            We watch boring things
            <br />
            until they become exciting.
          </p>
          <div className="owner">
            <span className="avatar">E</span>
            <div>
              <strong>Ekathit</strong>
              <small>{userEmail || 'Private workspace'}</small>
            </div>
            <button
              aria-label="ออกจากระบบ"
              title="ออกจากระบบ"
              onClick={async () => {
                try {
                  await api('/logout', {})
                  setData(null)
                  setSelected(null)
                } catch (err) {
                  setNotice({ message: err.message, error: true })
                }
              }}
            >
              ↗
            </button>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
        <span>Intelligence, over time.</span>
        <span className="local-indicator">
            <i /> {authMode === 'supabase' ? 'PRIVATE PRODUCTION' : 'LOCAL DEVELOPMENT'} <b>
              {data.projects.filter((p) => !p.mock).length
                ? 'มีข้อมูลรอ review'
                : 'ยังไม่มีโครงการจริง'}
            </b>
        </span>
        </header>
        <main className="main-content">
          {page === 'Dashboard' && (
            <Dashboard
              data={data}
              onOpen={onOpen}
              mutate={mutate}
              busy={busy}
              showStage={(stage) => {
                setFilter(stage)
                setPage('Projects')
              }}
            />
          )}
          {page === 'Projects' && (
            <Projects
              data={data}
              onOpen={onOpen}
              filter={filter}
              setFilter={setFilter}
            />
          )}
          {page === 'Alerts' && (
            <Alerts data={data} onOpen={onOpen} mutate={mutate} busy={busy} />
          )}
          {page === 'Settings' && <Settings data={data} authMode={authMode} />}
          <footer className="workspace-footer">
            <span>AI watches time. Human builds relationships.</span>
        <span>
          {data.projects.filter((p) => !p.mock).length
            ? 'ข้อมูล historical research ต้องรอ human review'
            : 'ยังไม่มีโครงการจริงในระบบ'}
        </span>
          </footer>
        </main>
      </div>
      {selected && (
        <Drawer
          key={selected}
          id={selected}
          data={data}
          close={() => setSelected(null)}
          mutate={mutate}
          busy={busy}
          notice={notice}
        />
      )}
      {notice && !selected && (
        <div
          className={`toast ${notice.error ? 'error' : ''}`}
          role={notice.error ? 'alert' : 'status'}
        >
          {notice.message}
          <button aria-label="ปิดข้อความ" onClick={() => setNotice(null)}>
            ✕
          </button>
        </div>
      )}
    </div>
  )
}
