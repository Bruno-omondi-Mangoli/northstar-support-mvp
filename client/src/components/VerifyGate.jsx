import { useState, useCallback } from 'react'
import LoadingSpinner from './LoadingSpinner'

/**
 * VerifyGate — wraps any page that needs email verification.
 * Renders a two-field form (order number + email). On success
 * calls onVerified(orderNumber, sessionToken).
 */
export default function VerifyGate({ defaultOrderNumber = '', onVerified, context = 'order' }) {
  const [orderNumber, setOrderNumber] = useState(defaultOrderNumber)
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [hint, setHint] = useState('')   // masked email hint after wrong email

  const handleSubmit = useCallback(async (e) => {
    e.preventDefault()
    setError('')
    setHint('')

    if (!orderNumber.trim()) return setError('Please enter your order number.')
    if (!email.trim())       return setError('Please enter your email address.')

    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRe.test(email.trim())) return setError('Please enter a valid email address.')

    setLoading(true)
    try {
      const res = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber: orderNumber.trim(), email: email.trim() })
      })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message || 'Verification failed.')

      if (!data.data.verified) {
        setHint(data.data.maskedEmail || '')
        setError('The email address did not match our records for that order.')
        return
      }

      onVerified(data.data.orderNumber, data.data.sessionToken)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [orderNumber, email, onVerified])

  const contextLabels = {
    order:  { heading: 'Verify Your Identity', sub: 'Enter your order number and the email address used at checkout.' },
    return: { heading: 'Verify to View Returns', sub: 'Enter your order number and the email address used at checkout.' },
  }
  const { heading, sub } = contextLabels[context] || contextLabels.order

  return (
    <div className="card p-6 max-w-md mx-auto">
      {/* Lock icon */}
      <div className="flex justify-center mb-4">
        <div className="w-14 h-14 rounded-full bg-brand-primary/10 flex items-center justify-center">
          <svg className="w-7 h-7 text-brand-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>
      </div>

      <h2 className="text-xl font-bold text-brand-primary text-center mb-1">{heading}</h2>
      <p className="text-gray-500 text-sm text-center mb-6">{sub}</p>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700" role="alert">
          {error}
          {hint && (
            <p className="mt-1 text-red-600">
              Hint: the email on this order ends with <strong>{hint}</strong>
            </p>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label htmlFor="vg-order" className="block text-sm font-semibold text-gray-700 mb-1.5">
            Order Number
          </label>
          <input
            id="vg-order"
            type="text"
            value={orderNumber}
            onChange={e => setOrderNumber(e.target.value)}
            placeholder="e.g. NS1001"
            className="input-field"
            autoComplete="off"
            spellCheck={false}
            disabled={loading}
          />
        </div>

        <div>
          <label htmlFor="vg-email" className="block text-sm font-semibold text-gray-700 mb-1.5">
            Email Address
          </label>
          <input
            id="vg-email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="Email used at checkout"
            className="input-field"
            autoComplete="email"
            disabled={loading}
          />
          <p className="mt-1.5 text-xs text-gray-400">
            We'll use this to confirm your identity — no email is sent.
          </p>
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? (
            <>
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Verifying…
            </>
          ) : (
            <>🔒 Verify & Continue</>
          )}
        </button>
      </form>

      {/* Only show demo credentials when VITE_SHOW_DEMO_HINTS=true (development only) */}
      {import.meta.env.VITE_SHOW_DEMO_HINTS === 'true' && (
        <p className="mt-4 text-xs text-center text-gray-400">
          Demo: <span className="font-mono">jane.doe@example.com</span> (NS1001),{' '}
          <span className="font-mono">michael.smith@example.com</span> (NS1002)
        </p>
      )}
    </div>
  )
}
