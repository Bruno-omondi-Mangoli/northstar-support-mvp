import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import VerifyGate from '../components/VerifyGate'
import ReturnStatus from '../components/ReturnStatus'
import ReturnForm from '../components/ReturnForm'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

export default function ReturnsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [sessionToken, setSessionToken] = useState('')
  const [verifiedOrder, setVerifiedOrder] = useState('')
  const [returnData, setReturnData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [confirmation, setConfirmation] = useState(null)

  const defaultOrder = searchParams.get('order') || ''

  const handleVerified = async (orderNumber, token) => {
    setSessionToken(token)
    setVerifiedOrder(orderNumber)
    setError('')
    setReturnData(null)
    setShowForm(false)
    setConfirmation(null)

    setLoading(true)
    try {
      const res = await fetch(`/api/returns/${encodeURIComponent(orderNumber)}`, {
        headers: { 'x-session-token': token }
      })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message || 'Return information not found.')
      setReturnData(data.data)
      setSearchParams({ order: orderNumber.toUpperCase() }, { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleReturnSuccess = (data) => {
    setConfirmation(data)
    setShowForm(false)
    // Re-fetch to reflect updated status
    if (sessionToken && verifiedOrder) handleVerified(verifiedOrder, sessionToken)
  }

  const reset = () => {
    setSessionToken('')
    setVerifiedOrder('')
    setReturnData(null)
    setError('')
    setShowForm(false)
    setConfirmation(null)
    setSearchParams({})
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-brand-primary mb-2">Returns & Refunds</h1>
        <p className="text-gray-600">Verify your identity to check return eligibility and manage returns.</p>
      </div>

      {/* Step 1: not yet verified */}
      {!sessionToken && (
        <VerifyGate
          defaultOrderNumber={defaultOrder}
          onVerified={handleVerified}
          context="return"
        />
      )}

      {/* Step 2: verified */}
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

          {/* Return submitted confirmation */}
          {confirmation && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-5" role="status">
              <div className="flex gap-3 items-start">
                <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 text-xl">✓</div>
                <div>
                  <h3 className="font-bold text-green-800 text-lg mb-1">Return Request Submitted!</h3>
                  <p className="text-green-700 text-sm mb-2">{confirmation.message}</p>
                  <div className="bg-white rounded-lg border border-green-200 px-4 py-2 inline-block">
                    <span className="text-xs text-gray-500 font-medium uppercase tracking-wide">Reference Number</span>
                    <p className="font-bold text-brand-primary text-xl">{confirmation.referenceNumber}</p>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Keep this reference number for your records.</p>
                </div>
              </div>
            </div>
          )}

          {loading && <LoadingSpinner message="Loading return information…" />}
          {!loading && error && <ErrorMessage message={error} onRetry={reset} />}

          {!loading && !error && returnData && !showForm && (
            <ReturnStatus data={returnData} onStartReturn={() => setShowForm(true)} />
          )}

          {showForm && returnData && (
            <ReturnForm
              orderNumber={returnData.orderNumber}
              productName={returnData.productName}
              sessionToken={sessionToken}
              onSuccess={handleReturnSuccess}
              onCancel={() => setShowForm(false)}
            />
          )}
        </div>
      )}
    </div>
  )
}
