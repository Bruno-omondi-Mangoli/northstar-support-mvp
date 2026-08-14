import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import VerifyGate from '../components/VerifyGate'
import OrderStatus from '../components/OrderStatus'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

export default function TrackOrderPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [sessionToken, setSessionToken] = useState('')
  const [verifiedOrder, setVerifiedOrder] = useState('')
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const defaultOrder = searchParams.get('order') || ''

  const handleVerified = async (orderNumber, token) => {
    setSessionToken(token)
    setVerifiedOrder(orderNumber)
    setError('')
    setOrder(null)

    setLoading(true)
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}`, {
        headers: { 'x-session-token': token }
      })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message || 'Order not found.')
      setOrder(data.data)
      setSearchParams({ order: orderNumber.toUpperCase() }, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const reset = () => {
    setSessionToken('')
    setVerifiedOrder('')
    setOrder(null)
    setError('')
    setSearchParams({})
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-brand-primary mb-2">Track Your Order</h1>
        <p className="text-gray-600">Verify your identity to see shipping status and delivery details.</p>
      </div>

      {/* Step 1: not yet verified */}
      {!sessionToken && (
        <VerifyGate
          defaultOrderNumber={defaultOrder}
          onVerified={handleVerified}
          context="order"
        />
      )}

      {/* Step 2: verified — show order */}
      {sessionToken && (
        <div className="space-y-5">
          {/* Verified indicator */}
          <div className="flex items-center gap-2 text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-2.5">
            <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
            <span><strong>Identity verified</strong> — viewing order {verifiedOrder}</span>
            <button onClick={reset} className="ml-auto text-xs text-green-600 hover:text-green-800 underline">
              Search different order
            </button>
          </div>

          {loading && <LoadingSpinner message="Loading your order…" />}

          {!loading && error && (
            <ErrorMessage message={error} onRetry={reset} />
          )}

          {!loading && !error && order && (
            <OrderStatus order={order} />
          )}
        </div>
      )}
    </div>
  )
}
