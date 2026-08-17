import { useState, useEffect, useCallback } from 'react'

const ADMIN_TOKEN = 'northstar-admin-2026'

const RETURN_STATUSES = ['Not Started', 'Requested', 'Item Received', 'Processing', 'Completed', 'Not Eligible']
const REFUND_STATUSES = ['Not Applicable', 'Pending', 'Processing', 'Refunded', 'Rejected']

const RETURN_COLORS = {
  'Not Started':   'bg-gray-100 text-gray-700 ring-gray-200',
  'Requested':     'bg-blue-100 text-blue-800 ring-blue-200',
  'Item Received': 'bg-indigo-100 text-indigo-800 ring-indigo-200',
  'Processing':    'bg-amber-100 text-amber-800 ring-amber-200',
  'Completed':     'bg-green-100 text-green-800 ring-green-200',
  'Not Eligible':  'bg-red-100 text-red-800 ring-red-200',
}
const REFUND_COLORS = {
  'Not Applicable': 'bg-gray-100 text-gray-600 ring-gray-200',
  'Pending':        'bg-amber-100 text-amber-800 ring-amber-200',
  'Processing':     'bg-blue-100 text-blue-800 ring-blue-200',
  'Refunded':       'bg-green-100 text-green-800 ring-green-200',
  'Rejected':       'bg-red-100 text-red-800 ring-red-200',
}

function StatusPill({ label, colorMap }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ring-1 transition-all duration-200 hover:brightness-95 hover:scale-105 cursor-default select-none ${colorMap[label] || 'bg-gray-100 text-gray-700 ring-gray-200'}`}>
      {label}
    </span>
  )
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(false)
  const [pinInput, setPinInput] = useState('')
  const [pinError, setPinError] = useState('')

  const [stats, setStats] = useState(null)
  const [returns, setReturns] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [editingId, setEditingId] = useState(null)
  const [editValues, setEditValues] = useState({})
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')

  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const headers = { 'x-admin-token': ADMIN_TOKEN }

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [statsRes, returnsRes] = await Promise.all([
        fetch('/api/admin/stats', { headers }),
        fetch('/api/admin/returns', { headers })
      ])
      const [statsData, returnsData] = await Promise.all([statsRes.json(), returnsRes.json()])
      if (statsData.success) setStats(statsData.data)
      if (returnsData.success) setReturns(returnsData.data)
    } catch {
      setError('Failed to load admin data.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { if (authed) load() }, [authed, load])

  const handlePin = (e) => {
    e.preventDefault()
    if (pinInput === ADMIN_TOKEN) {
      setAuthed(true)
      setPinError('')
    } else {
      setPinError('Incorrect admin token.')
    }
  }

  const startEdit = (row) => {
    setEditingId(row.id)
    setEditValues({ returnStatus: row.returnStatus, refundStatus: row.refundStatus })
    setSaveMsg('')
  }

  const saveEdit = async (id) => {
    setSaving(true)
    setSaveMsg('')
    try {
      const res = await fetch(`/api/admin/returns/${id}`, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ returnStatus: editValues.returnStatus, refundStatus: editValues.refundStatus })
      })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message || 'Save failed.')
      setSaveMsg('Saved!')
      setEditingId(null)
      load()
    } catch (err) {
      setSaveMsg(err.message)
    } finally {
      setSaving(false)
    }
  }

  const filtered = returns.filter(r => {
    const matchFilter = filter === 'all' || r.returnStatus === filter
    const q = search.toLowerCase()
    const matchSearch = !q || r.orderNumber.toLowerCase().includes(q)
      || r.customerName.toLowerCase().includes(q)
      || r.productName.toLowerCase().includes(q)
      || (r.referenceNumber || '').toLowerCase().includes(q)
    return matchFilter && matchSearch
  })

  // ── PIN gate ──────────────────────────────────────────────────
  if (!authed) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center p-4">
        <div className="card p-8 w-full max-w-sm hover:shadow-xl transition-shadow duration-300">
          <div className="text-center mb-6">
            <div className="w-14 h-14 bg-brand-primary rounded-full flex items-center justify-center mx-auto mb-3 hover:scale-110 transition-transform duration-200 cursor-default">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-brand-primary">Admin Dashboard</h1>
            <p className="text-gray-500 text-sm mt-1">Enter your admin token to continue</p>
          </div>
          {pinError && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{pinError}</div>
          )}
          <form onSubmit={handlePin} className="space-y-4">
            <input
              type="password"
              value={pinInput}
              onChange={e => setPinInput(e.target.value)}
              placeholder="Admin token"
              className="input-field"
              autoFocus
            />
            <button type="submit" className="btn-primary w-full hover:scale-[1.02] active:scale-[0.98] transition-transform duration-150">Enter Dashboard</button>
          </form>
          <p className="mt-4 text-xs text-center text-gray-400">
            Default token: <code className="bg-gray-100 px-1 rounded">northstar-admin-2026</code>
          </p>
        </div>
      </div>
    )
  }

  // ── Dashboard ─────────────────────────────────────────────────
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand-primary">Returns Admin Dashboard</h1>
          <p className="text-gray-500 text-sm mt-0.5">Manage and update return & refund statuses</p>
        </div>
        <div className="flex gap-2 items-center">
          <button onClick={load} className="btn-secondary text-sm hover:scale-[1.03] active:scale-[0.97] transition-transform duration-150">↻ Refresh</button>
          <button onClick={() => setAuthed(false)} className="text-sm text-gray-400 hover:text-red-500 transition-colors duration-200 underline underline-offset-2">Sign out</button>
        </div>
      </div>

      {saveMsg && (
        <div className={`mb-4 p-3 rounded-lg text-sm border ${saveMsg === 'Saved!' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
          {saveMsg}
        </div>
      )}

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          {[
            { label: 'Total Orders',       value: stats.totalOrders,       color: 'text-brand-primary', bg: 'group-hover:bg-brand-primary/5' },
            { label: 'Active Returns',     value: stats.totalReturns,      color: 'text-blue-700',      bg: 'group-hover:bg-blue-50' },
            { label: 'Pending Requests',   value: stats.pendingReturns,    color: 'text-amber-700',     bg: 'group-hover:bg-amber-50' },
            { label: 'Refunds Processing', value: stats.processingRefunds, color: 'text-indigo-700',    bg: 'group-hover:bg-indigo-50' },
            { label: 'Completed',          value: stats.completedReturns,  color: 'text-green-700',     bg: 'group-hover:bg-green-50' },
          ].map(s => (
            <div key={s.label} className={`group card p-4 text-center cursor-default hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 ${s.bg}`}>
              <p className={`text-3xl font-bold transition-transform duration-200 group-hover:scale-110 ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 mt-1 font-medium">{s.label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Filters + search */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <input
          type="search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by order, customer, product or ref…"
          className="input-field flex-1 text-sm"
        />
        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
          className="input-field sm:w-52 text-sm"
        >
          <option value="all">All statuses</option>
          {RETURN_STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading && (
        <div className="text-center py-12 text-gray-400">Loading…</div>
      )}
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">{error}</div>
      )}

      {/* Table */}
      {!loading && !error && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-brand-bg border-b border-gray-200">
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Order</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Customer</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Product</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Reference</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Return Status</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Refund Status</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Submitted</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="text-center py-12 text-gray-400">No returns match your filter.</td>
                  </tr>
                )}
                {filtered.map(row => (
                  <tr key={row.id} className="border-b border-gray-100 hover:bg-blue-50/40 hover:shadow-[inset_3px_0_0_#20639B] transition-all duration-150 group">
                    <td className="px-4 py-3 font-mono font-semibold text-brand-primary whitespace-nowrap group-hover:text-brand-secondary transition-colors duration-150">{row.orderNumber}</td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="font-medium text-gray-800">{row.customerName}</p>
                      <p className="text-xs text-gray-400">{row.customerEmail}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-700 max-w-[160px] truncate" title={row.productName}>{row.productName}</td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-500 whitespace-nowrap">{row.referenceNumber || '—'}</td>

                    {editingId === row.id ? (
                      <>
                        <td className="px-4 py-3">
                          <select
                            value={editValues.returnStatus}
                            onChange={e => setEditValues(v => ({ ...v, returnStatus: e.target.value }))}
                            className="input-field py-1.5 text-xs"
                          >
                            {RETURN_STATUSES.map(s => <option key={s}>{s}</option>)}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={editValues.refundStatus}
                            onChange={e => setEditValues(v => ({ ...v, refundStatus: e.target.value }))}
                            className="input-field py-1.5 text-xs"
                          >
                            {REFUND_STATUSES.map(s => <option key={s}>{s}</option>)}
                          </select>
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                          {row.submittedAt ? new Date(row.submittedAt).toLocaleDateString() : '—'}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex gap-2">
                            <button
                              onClick={() => saveEdit(row.id)}
                              disabled={saving}
                              className="text-xs bg-brand-secondary text-white px-3 py-1.5 rounded-lg hover:bg-brand-primary hover:scale-105 active:scale-95 transition-all duration-150 disabled:opacity-50"
                            >
                              {saving ? '…' : 'Save'}
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="text-xs text-gray-500 hover:text-red-500 hover:scale-105 active:scale-95 px-2 py-1.5 transition-all duration-150"
                            >
                              Cancel
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <StatusPill label={row.returnStatus} colorMap={RETURN_COLORS} />
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <StatusPill label={row.refundStatus} colorMap={REFUND_COLORS} />
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">
                          {row.submittedAt ? new Date(row.submittedAt).toLocaleDateString() : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => startEdit(row)}
                            className="text-xs text-brand-secondary hover:text-brand-primary font-semibold whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-1 rounded-md hover:bg-brand-secondary/10 active:bg-brand-secondary/20 transition-all duration-150 group/btn"
                          >
                            <svg className="w-3 h-3 transition-transform duration-150 group-hover/btn:rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                            Edit Status
                          </button>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 text-xs text-gray-400">
            Showing {filtered.length} of {returns.length} return records
          </div>
        </div>
      )}
    </div>
  )
}
