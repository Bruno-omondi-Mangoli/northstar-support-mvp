import { useState, useEffect, useCallback } from 'react'

/**
 * AdminPage — protected admin dashboard for managing return and refund statuses.
 *
 * Security: the admin token is validated server-side via POST /api/admin/login.
 * The raw token value is never compared or stored in the client bundle — only
 * the server knows the expected value.  Once validated the token is held in
 * component state (sessionStorage for persistence across refreshes) and sent
 * as an x-admin-token header on every subsequent API call.
 */

const RETURN_STATUSES = ['Not Started', 'Requested', 'Item Received', 'Processing', 'Completed', 'Not Eligible']
const REFUND_STATUSES = ['Not Applicable', 'Pending', 'Processing', 'Refunded', 'Rejected']

/** Statuses that negatively affect the customer — require an explicit confirmation before saving. */
const DESTRUCTIVE_RETURN = new Set(['Not Eligible'])
const DESTRUCTIVE_REFUND = new Set(['Rejected'])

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

/** Coloured pill used in both table view and edit mode labels. */
function StatusPill({ label, colorMap }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ring-1 transition-all duration-200 hover:brightness-95 hover:scale-105 cursor-default select-none ${colorMap[label] || 'bg-gray-100 text-gray-700 ring-gray-200'}`}>
      {label}
    </span>
  )
}

/**
 * ConfirmDialog — lightweight inline confirmation prompt shown before saving
 * a status change that is considered destructive (e.g. "Not Eligible", "Rejected").
 * Renders as an overlay above the table row rather than a blocking modal.
 */
function ConfirmDialog({ message, onConfirm, onCancel }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4" role="dialog" aria-modal="true">
      <div className="bg-white rounded-xl shadow-xl p-6 max-w-sm w-full border border-gray-200">
        <div className="flex items-start gap-3 mb-4">
          {/* Warning icon */}
          <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
            </svg>
          </div>
          <div>
            <h3 className="font-bold text-gray-900 mb-1">Confirm status change</h3>
            <p className="text-sm text-gray-600">{message}</p>
          </div>
        </div>
        <div className="flex gap-3 justify-end">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  )
}

export default function AdminPage() {
  // ── Auth state ────────────────────────────────────────────────
  /**
   * adminToken is set after the server validates the pin.
   * It is persisted in sessionStorage so the user stays authenticated
   * across page refreshes within the same browser tab.
   */
  const [adminToken, setAdminToken] = useState(() => sessionStorage.getItem('admin_token') || '')
  const authed = Boolean(adminToken)

  const [pinInput, setPinInput] = useState('')
  const [pinError, setPinError] = useState('')
  const [pinLoading, setPinLoading] = useState(false)

  // ── Dashboard state ───────────────────────────────────────────
  const [stats, setStats] = useState(null)
  const [returns, setReturns] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // ── Edit state ────────────────────────────────────────────────
  const [editingId, setEditingId] = useState(null)
  const [editValues, setEditValues] = useState({})
  const [saving, setSaving] = useState(false)
  const [saveMsg, setSaveMsg] = useState('')

  /** Confirmation dialog state — set to a pending save payload while waiting for user confirmation. */
  const [pendingConfirm, setPendingConfirm] = useState(null)

  // ── Filters ───────────────────────────────────────────────────
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [sortField, setSortField] = useState('submittedAt') // 'submittedAt' | 'orderNumber' | 'customerName'
  const [sortDir, setSortDir] = useState('desc')            // 'asc' | 'desc'
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const headers = { 'x-admin-token': adminToken }

  // ── Data loading ──────────────────────────────────────────────
  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [statsRes, returnsRes] = await Promise.all([
        fetch('/api/admin/stats', { headers }),
        fetch('/api/admin/returns', { headers })
      ])
      // If the server returns 401 the stored token is no longer valid — sign out.
      if (statsRes.status === 401 || returnsRes.status === 401) {
        handleSignOut()
        return
      }
      const [statsData, returnsData] = await Promise.all([statsRes.json(), returnsRes.json()])
      if (statsData.success) setStats(statsData.data)
      if (returnsData.success) setReturns(returnsData.data)
    } catch {
      setError('Failed to load admin data.')
    } finally {
      setLoading(false)
    }
  }, [adminToken])

  useEffect(() => { if (authed) load() }, [authed, load])

  // ── Authentication ────────────────────────────────────────────
  /**
   * Send the entered token to the server for validation.
   * The server compares it against the ADMIN_TOKEN env var — the expected
   * value never travels to the browser, so it cannot be read from the bundle.
   */
  const handlePin = async (e) => {
    e.preventDefault()
    setPinError('')
    setPinLoading(true)
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: pinInput })
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        setPinError(data.message || 'Incorrect admin token.')
        return
      }
      // Persist validated token so the user survives a page refresh.
      sessionStorage.setItem('admin_token', data.data.token)
      setAdminToken(data.data.token)
    } catch {
      setPinError('Could not reach the server. Please try again.')
    } finally {
      setPinLoading(false)
    }
  }

  const handleSignOut = () => {
    sessionStorage.removeItem('admin_token')
    setAdminToken('')
    setPinInput('')
    setStats(null)
    setReturns([])
  }

  // ── Edit helpers ──────────────────────────────────────────────
  const startEdit = (row) => {
    setEditingId(row.id)
    setEditValues({ returnStatus: row.returnStatus, refundStatus: row.refundStatus })
    setSaveMsg('')
  }

  /**
   * Check whether the pending save targets a destructive status change.
   * If so, surface the confirmation dialog instead of saving immediately.
   */
  const requestSave = (id) => {
    const isDestructive =
      DESTRUCTIVE_RETURN.has(editValues.returnStatus) ||
      DESTRUCTIVE_REFUND.has(editValues.refundStatus)

    if (isDestructive) {
      setPendingConfirm({ id })
    } else {
      saveEdit(id)
    }
  }

  const saveEdit = async (id) => {
    setPendingConfirm(null)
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

  // ── Sort helper ───────────────────────────────────────────────
  /** Toggle sort direction if the same field is clicked; otherwise switch to new field descending. */
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDir('desc')
    }
  }

  // ── Filtering & sorting ───────────────────────────────────────
  const filtered = returns
    .filter(r => {
      const matchFilter = filter === 'all' || r.returnStatus === filter
      const q = search.toLowerCase()
      const matchSearch = !q
        || r.orderNumber.toLowerCase().includes(q)
        || r.customerName.toLowerCase().includes(q)
        || r.productName.toLowerCase().includes(q)
        || (r.referenceNumber || '').toLowerCase().includes(q)
      // Date-range filter — compare against submittedAt (ISO string) or orderDate
      const date = r.submittedAt ? new Date(r.submittedAt) : null
      const matchFrom = !dateFrom || (date && date >= new Date(dateFrom))
      const matchTo   = !dateTo   || (date && date <= new Date(dateTo + 'T23:59:59'))
      return matchFilter && matchSearch && matchFrom && matchTo
    })
    .sort((a, b) => {
      let aVal, bVal
      if (sortField === 'submittedAt') {
        aVal = a.submittedAt ? new Date(a.submittedAt).getTime() : 0
        bVal = b.submittedAt ? new Date(b.submittedAt).getTime() : 0
      } else if (sortField === 'orderNumber') {
        aVal = a.orderNumber; bVal = b.orderNumber
      } else if (sortField === 'customerName') {
        aVal = a.customerName; bVal = b.customerName
      } else {
        return 0
      }
      if (aVal < bVal) return sortDir === 'asc' ? -1 : 1
      if (aVal > bVal) return sortDir === 'asc' ? 1 : -1
      return 0
    })

  /** Small chevron indicating the active sort direction. */
  const SortIcon = ({ field }) => (
    <span className={`ml-1 text-xs ${sortField === field ? 'text-brand-secondary' : 'text-gray-300'}`}>
      {sortField === field ? (sortDir === 'asc' ? '▲' : '▼') : '⇅'}
    </span>
  )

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
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700" role="alert">
              {pinError}
            </div>
          )}
          <form onSubmit={handlePin} className="space-y-4">
            <input
              type="password"
              value={pinInput}
              onChange={e => setPinInput(e.target.value)}
              placeholder="Admin token"
              className="input-field"
              autoFocus
              disabled={pinLoading}
            />
            <button
              type="submit"
              disabled={pinLoading || !pinInput}
              className="btn-primary w-full hover:scale-[1.02] active:scale-[0.98] transition-transform duration-150"
            >
              {pinLoading ? 'Verifying…' : 'Enter Dashboard'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  // ── Dashboard ─────────────────────────────────────────────────
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Confirmation dialog for destructive status changes */}
      {pendingConfirm && (
        <ConfirmDialog
          message={`You are setting this to "${editValues.returnStatus !== 'Not Eligible' ? editValues.refundStatus : editValues.returnStatus}". This negatively affects the customer and cannot be undone from the UI. Are you sure?`}
          onConfirm={() => saveEdit(pendingConfirm.id)}
          onCancel={() => setPendingConfirm(null)}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-brand-primary">Returns Admin Dashboard</h1>
          <p className="text-gray-500 text-sm mt-0.5">Manage and update return &amp; refund statuses</p>
        </div>
        <div className="flex gap-2 items-center">
          <button onClick={load} className="btn-secondary text-sm hover:scale-[1.03] active:scale-[0.97] transition-transform duration-150">↻ Refresh</button>
          <button onClick={handleSignOut} className="text-sm text-gray-400 hover:text-red-500 transition-colors duration-200 underline underline-offset-2">Sign out</button>
        </div>
      </div>

      {saveMsg && (
        <div className={`mb-4 p-3 rounded-lg text-sm border ${saveMsg === 'Saved!' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'}`}>
          {saveMsg}
        </div>
      )}

      {/* Stats cards */}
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

      {/* Filters, search, date range, and sort controls */}
      <div className="flex flex-col gap-3 mb-5">
        {/* Row 1: text search + status filter */}
        <div className="flex flex-col sm:flex-row gap-3">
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
        {/* Row 2: date-range filter */}
        <div className="flex flex-col sm:flex-row gap-3 items-center">
          <label className="text-xs text-gray-500 font-semibold whitespace-nowrap">Submitted between</label>
          <input
            type="date"
            value={dateFrom}
            onChange={e => setDateFrom(e.target.value)}
            className="input-field sm:w-44 text-sm"
            aria-label="From date"
          />
          <span className="text-gray-400 text-xs">and</span>
          <input
            type="date"
            value={dateTo}
            onChange={e => setDateTo(e.target.value)}
            className="input-field sm:w-44 text-sm"
            aria-label="To date"
          />
          {(dateFrom || dateTo) && (
            <button
              onClick={() => { setDateFrom(''); setDateTo('') }}
              className="text-xs text-gray-400 hover:text-red-500 transition-colors underline"
            >
              Clear dates
            </button>
          )}
        </div>
      </div>

      {loading && <div className="text-center py-12 text-gray-400">Loading…</div>}
      {error && <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">{error}</div>}

      {/* Table */}
      {!loading && !error && (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-brand-bg border-b border-gray-200">
                  {/* Sortable column headers */}
                  <th
                    className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap cursor-pointer hover:text-brand-primary select-none"
                    onClick={() => handleSort('orderNumber')}
                  >
                    Order <SortIcon field="orderNumber" />
                  </th>
                  <th
                    className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap cursor-pointer hover:text-brand-primary select-none"
                    onClick={() => handleSort('customerName')}
                  >
                    Customer <SortIcon field="customerName" />
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Product</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Reference</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Return Status</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Refund Status</th>
                  <th
                    className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap cursor-pointer hover:text-brand-primary select-none"
                    onClick={() => handleSort('submittedAt')}
                  >
                    Submitted <SortIcon field="submittedAt" />
                  </th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600 whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody>
                {/* Empty state — shown when filters return no results */}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8}>
                      <div className="flex flex-col items-center justify-center py-16 text-center px-6">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                          <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                          </svg>
                        </div>
                        <p className="text-gray-700 font-semibold text-base mb-1">No returns found</p>
                        <p className="text-gray-400 text-sm max-w-xs">
                          {search || filter !== 'all' || dateFrom || dateTo
                            ? 'No records match your current filters. Try adjusting the search, status, or date range.'
                            : 'There are no return records yet. They will appear here once customers submit return requests.'}
                        </p>
                        {(search || filter !== 'all' || dateFrom || dateTo) && (
                          <button
                            onClick={() => { setSearch(''); setFilter('all'); setDateFrom(''); setDateTo('') }}
                            className="mt-4 text-sm text-brand-secondary hover:text-brand-primary font-semibold underline underline-offset-2 transition-colors"
                          >
                            Clear all filters
                          </button>
                        )}
                      </div>
                    </td>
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
                              onClick={() => requestSave(row.id)}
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
                            <svg className="w-3 h-3 transition-transform duration-150 group-hover/btn:rotate-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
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
