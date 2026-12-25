import { useEffect, useMemo, useState } from 'react'

const API_BASE =
  import.meta.env.VITE_API_BASE ||
  'https://karan-clinic-automation.app.n8n.cloud/webhook'
const ANALYTICS_URL = `${API_BASE}/analytics-report`
const CLINIC_API_KEY = import.meta.env.VITE_CLINIC_API_KEY || ''

const formatIsoDate = (dateObj) => {
  const y = dateObj.getFullYear()
  const m = String(dateObj.getMonth() + 1).padStart(2, '0')
  const d = String(dateObj.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const getPresetRange = (preset) => {
  const now = new Date()
  const todayStr = formatIsoDate(now)

  if (preset === 'today') {
    return { start: todayStr, end: todayStr }
  }
  if (preset === 'week') {
    const day = now.getDay()
    const diffToMonday = day === 0 ? -6 : 1 - day
    const start = new Date(now)
    start.setDate(now.getDate() + diffToMonday)
    const end = new Date(start)
    end.setDate(start.getDate() + 6)
    return { start: formatIsoDate(start), end: formatIsoDate(end) }
  }
  if (preset === 'month') {
    const start = new Date(now.getFullYear(), now.getMonth(), 1)
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    return { start: formatIsoDate(start), end: formatIsoDate(end) }
  }
  return { start: '2020-01-01', end: todayStr }
}

const getWeekKey = (dateStr) => {
  if (!dateStr) return 'Unknown'
  const [y, m, d] = dateStr.split('-').map(Number)
  if (!y || !m || !d) return 'Unknown'
  const dt = new Date(Date.UTC(y, m - 1, d))
  const dayNum = dt.getUTCDay() || 7
  dt.setUTCDate(dt.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1))
  const weekNo = Math.ceil((((dt - yearStart) / 86400000) + 1) / 7)
  return `${dt.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`
}

function BarChart({ title, items, valueKey = 'value', labelKey = 'label', color = '#0f4c5c' }) {
  const maxVal = Math.max(1, ...items.map((i) => Number(i[valueKey] || 0)))
  return (
    <div style={{ border: '1px solid #d0d7de', borderRadius: 8, padding: 14, background: '#fff' }}>
      <h4 style={{ margin: '0 0 12px' }}>{title}</h4>
      {items.length === 0 ? (
        <p style={{ color: '#64748b', margin: 0 }}>No data for selected filters.</p>
      ) : (
        <div style={{ display: 'grid', gap: 8 }}>
          {items.map((item) => {
            const val = Number(item[valueKey] || 0)
            const pct = Math.round((val / maxVal) * 100)
            return (
              <div key={item[labelKey]}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 3 }}>
                  <span>{item[labelKey]}</span>
                  <strong>{val}</strong>
                </div>
                <div style={{ height: 10, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
                  <div style={{ width: `${pct}%`, height: '100%', background: color }} />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function StatusPieChart({ completed, pending, cancelled }) {
  const total = completed + pending + cancelled
  const cPct = total ? (completed / total) * 100 : 0
  const pPct = total ? (pending / total) * 100 : 0

  const gradient = total
    ? `conic-gradient(#16a34a 0% ${cPct}%, #f59e0b ${cPct}% ${cPct + pPct}%, #dc2626 ${cPct + pPct}% 100%)`
    : '#e2e8f0'

  return (
    <div style={{ border: '1px solid #d0d7de', borderRadius: 8, padding: 14, background: '#fff' }}>
      <h4 style={{ margin: '0 0 12px' }}>Appointment Status Distribution</h4>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
        <div
          aria-label="Appointment status pie chart"
          style={{
            width: 120,
            height: 120,
            borderRadius: '50%',
            background: gradient,
            position: 'relative',
            flexShrink: 0,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 24,
              borderRadius: '50%',
              background: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              fontSize: 14,
            }}
          >
            {total}
          </div>
        </div>
        <div style={{ display: 'grid', gap: 6, fontSize: 13 }}>
          <div><span style={{ color: '#16a34a', fontWeight: 700 }}>●</span> Completed: <strong>{completed}</strong></div>
          <div><span style={{ color: '#f59e0b', fontWeight: 700 }}>●</span> Pending / Confirmed: <strong>{pending}</strong></div>
          <div><span style={{ color: '#dc2626', fontWeight: 700 }}>●</span> Cancelled: <strong>{cancelled}</strong></div>
        </div>
      </div>
    </div>
  )
}

export default function ReportsAnalytics() {
  const [data, setData] = useState({
    hasPaymentData: false,
    patients: [],
    appointments: [],
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const initialMonth = getPresetRange('month')
  const [preset, setPreset] = useState('month')
  const [startDate, setStartDate] = useState(initialMonth.start)
  const [endDate, setEndDate] = useState(initialMonth.end)
  const [doctorFilter, setDoctorFilter] = useState('ALL')

  const loadAnalytics = async () => {
    setLoading(true)
    setError('')
    try {
      const res = await fetch(ANALYTICS_URL, {
        headers: {
          'X-Clinic-Api-Key': CLINIC_API_KEY,
        },
      })
      if (!res.ok) throw new Error(`Failed to fetch analytics (${res.status})`)
      const json = await res.json()
      const payload = Array.isArray(json) ? json[0] : json
      if (payload?.success === false) {
        throw new Error(payload?.message || 'Analytics request rejected.')
      }
      setData({
        hasPaymentData: Boolean(payload?.hasPaymentData),
        patients: Array.isArray(payload?.patients) ? payload.patients : [],
        appointments: Array.isArray(payload?.appointments) ? payload.appointments : [],
      })
    } catch (err) {
      setError(err.message || 'Could not load analytics data.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAnalytics()
  }, [])

  const applyPreset = (nextPreset) => {
    setPreset(nextPreset)
    if (nextPreset !== 'custom') {
      const range = getPresetRange(nextPreset)
      setStartDate(range.start)
      setEndDate(range.end)
    }
  }

  const doctorOptions = useMemo(() => {
    const map = new Map()
    for (const a of data.appointments) {
      if (a.doctorId) {
        map.set(a.doctorId, a.doctorName || a.doctorId)
      }
    }
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }))
  }, [data.appointments])

  const metrics = useMemo(() => {
    const todayStr = formatIsoDate(new Date())

    const inRangeAppointments = data.appointments.filter((a) => {
      const dateOk = (!startDate || a.date >= startDate) && (!endDate || a.date <= endDate)
      const docOk = doctorFilter === 'ALL' || a.doctorId === doctorFilter
      return dateOk && docOk
    })

    const completed = inRangeAppointments.filter((a) => a.status === 'Completed').length
    const cancelled = inRangeAppointments.filter((a) => a.status === 'Cancelled').length
    const pending = inRangeAppointments.filter(
      (a) => a.status !== 'Completed' && a.status !== 'Cancelled' && a.status !== 'Rejected'
    ).length
    const todayCount = data.appointments.filter((a) => a.date === todayStr).length
    const upcomingCount = data.appointments.filter(
      (a) => a.date >= todayStr && a.status === 'Confirmed'
    ).length

    // Daily, Weekly, Monthly counts
    const dailyMap = {}
    const weeklyMap = {}
    const monthlyMap = {}
    const doctorPerfMap = {}

    for (const a of inRangeAppointments) {
      const dKey = a.date || 'Unknown'
      dailyMap[dKey] = (dailyMap[dKey] || 0) + 1

      const wKey = getWeekKey(a.date)
      weeklyMap[wKey] = (weeklyMap[wKey] || 0) + 1

      const mKey = (a.date || '').slice(0, 7) || 'Unknown'
      monthlyMap[mKey] = (monthlyMap[mKey] || 0) + 1

      const docKey = a.doctorId || 'UNKNOWN'
      if (!doctorPerfMap[docKey]) {
        doctorPerfMap[docKey] = {
          doctorId: docKey,
          doctorName: a.doctorName || docKey,
          total: 0,
          completed: 0,
          cancelled: 0,
        }
      }
      doctorPerfMap[docKey].total += 1
      if (a.status === 'Completed') doctorPerfMap[docKey].completed += 1
      if (a.status === 'Cancelled') doctorPerfMap[docKey].cancelled += 1
    }

    // Patient analytics
    const activePatients = data.patients.filter((p) => (p.status || 'Active') === 'Active').length
    const newPatientsInRange = data.patients.filter((p) => {
      if (!p.registeredDate) return false
      return (!startDate || p.registeredDate >= startDate) && (!endDate || p.registeredDate <= endDate)
    }).length

    const monthlyRegMap = {}
    for (const p of data.patients) {
      const mKey = (p.registeredDate || '').slice(0, 7) || 'Unknown'
      monthlyRegMap[mKey] = (monthlyRegMap[mKey] || 0) + 1
    }

    const monthlyRegEntries = Object.entries(monthlyRegMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, count]) => ({ month, count }))

    const monthlyGrowth = monthlyRegEntries.map((entry, idx) => {
      if (idx === 0) return { ...entry, growthPct: null }
      const prev = monthlyRegEntries[idx - 1].count
      const growthPct = prev === 0 ? 100 : Math.round(((entry.count - prev) / prev) * 100)
      return { ...entry, growthPct }
    })

    return {
      totalPatients: data.patients.length,
      activePatients,
      newPatientsInRange,
      totalAppointments: inRangeAppointments.length,
      todayCount,
      upcomingCount,
      completed,
      pending,
      cancelled,
      totalDoctors: doctorOptions.length,
      dailySeries: Object.entries(dailyMap).sort(([a], [b]) => a.localeCompare(b)).map(([label, value]) => ({ label, value })),
      weeklySeries: Object.entries(weeklyMap).sort(([a], [b]) => a.localeCompare(b)).map(([label, value]) => ({ label, value })),
      monthlySeries: Object.entries(monthlyMap).sort(([a], [b]) => a.localeCompare(b)).map(([label, value]) => ({ label, value })),
      doctorPerformance: Object.values(doctorPerfMap).sort((a, b) => b.total - a.total),
      monthlyGrowth,
    }
  }, [data, startDate, endDate, doctorFilter, doctorOptions.length])

  const exportCsv = () => {
    const lines = [
      ['ClinicCare Reports & Analytics'],
      [`Date Range: ${startDate} to ${endDate}`],
      [`Doctor Filter: ${doctorFilter}`],
      [],
      ['Metric', 'Value'],
      ['Total Registered Patients', metrics.totalPatients],
      ['Active Patients', metrics.activePatients],
      ['New Patients in Range', metrics.newPatientsInRange],
      ['Total Appointments (Filtered)', metrics.totalAppointments],
      ["Today's Appointments", metrics.todayCount],
      ['Upcoming Confirmed Appointments', metrics.upcomingCount],
      ['Completed Appointments', metrics.completed],
      ['Pending/Confirmed Appointments', metrics.pending],
      ['Cancelled Appointments', metrics.cancelled],
      ['Doctors with Appointments', metrics.totalDoctors],
      [],
      ['Doctor', 'Total', 'Completed', 'Cancelled'],
      ...metrics.doctorPerformance.map((d) => [d.doctorName, d.total, d.completed, d.cancelled]),
    ]
    const csv = lines.map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `cliniccare-report-${startDate}-to-${endDate}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h2 style={{ margin: 0 }}>Reports & Analytics Dashboard</h2>
          <small style={{ color: '#475569' }}>
            Range: <strong>{startDate}</strong> to <strong>{endDate}</strong> • Privacy-safe aggregated metrics (no PII)
          </small>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="lang-switch__btn" onClick={loadAnalytics} disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          <button type="button" className="lang-switch__btn" onClick={exportCsv}>
            Export CSV
          </button>
          <button type="button" className="lang-switch__btn" onClick={() => window.print()}>
            Export PDF
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', padding: 12, border: '1px solid #d0d7de', borderRadius: 8, background: '#f8fafc' }}>
        {['today', 'week', 'month', 'custom'].map((p) => (
          <button
            key={p}
            type="button"
            className={`lang-switch__btn ${preset === p ? 'is-active' : ''}`}
            onClick={() => applyPreset(p)}
          >
            {p === 'today' ? 'Today' : p === 'week' ? 'This Week' : p === 'month' ? 'This Month' : 'Custom Range'}
          </button>
        ))}
        <input
          type="date"
          value={startDate}
          onChange={(e) => { setPreset('custom'); setStartDate(e.target.value) }}
        />
        <input
          type="date"
          value={endDate}
          onChange={(e) => { setPreset('custom'); setEndDate(e.target.value) }}
        />
        <select value={doctorFilter} onChange={(e) => setDoctorFilter(e.target.value)}>
          <option value="ALL">All Doctors</option>
          {doctorOptions.map((d) => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
      </div>

      {error && (
        <div role="status" className="status status--error">
          {error}
        </div>
      )}

      {/* Overview KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
        {[
          ['Total Patients', metrics.totalPatients],
          ['Active Patients', metrics.activePatients],
          ['New in Range', metrics.newPatientsInRange],
          ['Appointments (Range)', metrics.totalAppointments],
          ["Today's Appts", metrics.todayCount],
          ['Upcoming Confirmed', metrics.upcomingCount],
          ['Completed', metrics.completed],
          ['Cancelled', metrics.cancelled],
          ['Doctors', metrics.totalDoctors],
        ].map(([label, val]) => (
          <div key={label} style={{ border: '1px solid #d0d7de', borderRadius: 8, padding: 12, background: '#fff' }}>
            <div style={{ fontSize: 12, color: '#64748b' }}>{label}</div>
            <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>{val}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
        <StatusPieChart
          completed={metrics.completed}
          pending={metrics.pending}
          cancelled={metrics.cancelled}
        />
        <BarChart
          title="Doctor-Wise Appointments (Filtered)"
          items={metrics.doctorPerformance.map((d) => ({ label: d.doctorName, value: d.total }))}
          color="#0f4c5c"
        />
        <BarChart
          title="Monthly Appointment Trends"
          items={metrics.monthlySeries}
          color="#2563eb"
        />
        <BarChart
          title="Daily Appointments (Filtered)"
          items={metrics.dailySeries}
          color="#0d9488"
        />
      </div>

      {/* Appointment Summary & Patient Growth */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
        <div style={{ border: '1px solid #d0d7de', borderRadius: 8, padding: 14, background: '#fff' }}>
          <h4 style={{ margin: '0 0 8px' }}>Weekly Breakdown</h4>
          {metrics.weeklySeries.length === 0 ? (
            <p style={{ color: '#64748b', margin: 0 }}>No weekly data in range.</p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {metrics.weeklySeries.map((w) => (
                <li key={w.label}>{w.label}: <strong>{w.value}</strong></li>
              ))}
            </ul>
          )}
        </div>

        <div style={{ border: '1px solid #d0d7de', borderRadius: 8, padding: 14, background: '#fff' }}>
          <h4 style={{ margin: '0 0 8px' }}>Patient Registration Trends & Growth</h4>
          {metrics.monthlyGrowth.length === 0 ? (
            <p style={{ color: '#64748b', margin: 0 }}>No registration data.</p>
          ) : (
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {metrics.monthlyGrowth.map((m) => (
                <li key={m.month}>
                  {m.month}: <strong>{m.count}</strong> registrations
                  {m.growthPct !== null ? ` (${m.growthPct >= 0 ? '+' : ''}${m.growthPct}% vs prev month)` : ''}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Doctor Performance Table */}
      <div style={{ border: '1px solid #d0d7de', borderRadius: 8, padding: 14, background: '#fff', overflowX: 'auto' }}>
        <h4 style={{ margin: '0 0 10px' }}>Doctor Performance</h4>
        <table width="100%" cellPadding="8" style={{ borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f1f5f9', textAlign: 'left' }}>
              <th>Doctor</th>
              <th>Total Appointments</th>
              <th>Completed</th>
              <th>Cancelled</th>
            </tr>
          </thead>
          <tbody>
            {metrics.doctorPerformance.map((d) => (
              <tr key={d.doctorId} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td>{d.doctorName} ({d.doctorId})</td>
                <td>{d.total}</td>
                <td>{d.completed}</td>
                <td>{d.cancelled}</td>
              </tr>
            ))}
            {metrics.doctorPerformance.length === 0 && (
              <tr><td colSpan="4">No doctor performance records in selected range.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Revenue Notice */}
      <div style={{ border: '1px solid #cbd5e1', borderRadius: 8, padding: 14, background: '#f8fafc' }}>
        <h4 style={{ margin: '0 0 6px' }}>Revenue Report</h4>
        {!data.hasPaymentData ? (
          <p style={{ margin: 0, color: '#475569' }}>
            No payment, fee, or refund columns exist in your current Google Sheets schema. Revenue is intentionally not estimated or assumed to be paid.
          </p>
        ) : (
          <p style={{ margin: 0 }}>Payment columns detected — connect paid/unpaid/refunded fields in n8n to display totals.</p>
        )}
      </div>
    </div>
  )
}