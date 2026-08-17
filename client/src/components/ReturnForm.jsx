import { useState } from 'react'
import LoadingSpinner from './LoadingSpinner'

const REASONS = [
  'Product damaged',
  'Wrong product received',
  "Product doesn't fit",
  'Changed my mind',
  'Product not as described',
  'Other',
]

export default function ReturnForm({ orderNumber, productName, sessionToken, onSuccess, onCancel }) {
  const [reason, setReason] = useState('')
  const [details, setDetails] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!reason) {
      setError('Please select a reason for your return.')
      return
    }

    setLoading(true)
    try {
      const res = await fetch('/api/returns', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(sessionToken ? { 'x-session-token': sessionToken } : {})
        },
        body: JSON.stringify({ orderNumber, reason, details }),
      })
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to submit return request.')
      }
      onSuccess(data.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-xl font-bold text-brand-primary">Start a Return</h3>
          <p className="text-sm text-gray-500 mt-0.5">Order {orderNumber} · {productName}</p>
        </div>
        <button
          onClick={onCancel}
          className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          aria-label="Cancel return"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div className="space-y-5">
          {/* Reason */}
          <div>
            <label htmlFor="return-reason" className="block text-sm font-semibold text-gray-700 mb-1.5">
              Reason for return <span className="text-red-500" aria-hidden="true">*</span>
            </label>
            <select
              id="return-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="input-field"
              required
              aria-required="true"
            >
              <option value="">Select a reason…</option>
              {REASONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          {/* Details — textarea with live character counter and colour feedback */}
          <div>
            <label htmlFor="return-details" className="block text-sm font-semibold text-gray-700 mb-1.5">
              Additional details <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <textarea
              id="return-details"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              className="input-field min-h-[100px] resize-y"
              placeholder="Please provide any additional information about your return…"
              maxLength={500}
              aria-describedby="details-hint details-counter"
            />
            {/* Live character counter — turns amber when nearing the limit, red at the cap */}
            <div className="flex items-center justify-between mt-1">
              <p id="details-hint" className="text-xs text-gray-400">
                Additional context helps us process your return faster.
              </p>
              <p
                id="details-counter"
                aria-live="polite"
                className={`text-xs font-medium tabular-nums transition-colors ${
                  details.length >= 500 ? 'text-red-500' :
                  details.length >= 400 ? 'text-amber-500' :
                  'text-gray-400'
                }`}
              >
                {details.length}/500
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1 sm:flex-none sm:px-8"
            >
              {loading ? (
                <>
                  <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Submitting…
                </>
              ) : (
                'Submit Return Request'
              )}
            </button>
            <button type="button" onClick={onCancel} className="btn-secondary flex-1 sm:flex-none">
              Cancel
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}
