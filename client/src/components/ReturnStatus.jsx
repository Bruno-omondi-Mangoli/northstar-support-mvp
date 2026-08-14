const RETURN_STATUS_CONFIG = {
  'Not Started':  { bg: 'bg-gray-100',   text: 'text-gray-700'  },
  Requested:      { bg: 'bg-blue-100',   text: 'text-blue-800'  },
  'Item Received':{ bg: 'bg-indigo-100', text: 'text-indigo-800'},
  Processing:     { bg: 'bg-amber-100',  text: 'text-amber-800' },
  Completed:      { bg: 'bg-green-100',  text: 'text-green-800' },
  'Not Eligible': { bg: 'bg-red-100',    text: 'text-red-800'   },
}

const REFUND_STATUS_CONFIG = {
  'Not Applicable': { bg: 'bg-gray-100',  text: 'text-gray-600'  },
  Pending:          { bg: 'bg-amber-100', text: 'text-amber-800' },
  Processing:       { bg: 'bg-blue-100',  text: 'text-blue-800'  },
  Refunded:         { bg: 'bg-green-100', text: 'text-green-800' },
  Rejected:         { bg: 'bg-red-100',   text: 'text-red-800'   },
}

function StatusChip({ label, config }) {
  const cfg = config[label] || { bg: 'bg-gray-100', text: 'text-gray-700' }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-semibold ${cfg.bg} ${cfg.text}`}>
      {label}
    </span>
  )
}

export default function ReturnStatus({ data, onStartReturn }) {
  const {
    orderNumber, productName, returnEligible, returnWindowDays,
    returnStatus, refundStatus, referenceNumber, submittedAt
  } = data

  return (
    <div className="card overflow-hidden">
      {/* Header */}
      <div className="bg-brand-primary px-6 py-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <p className="text-blue-300 text-xs font-medium uppercase tracking-wide mb-0.5">Return & Refund Status</p>
            <h2 className="text-white text-xl font-bold">Order {orderNumber}</h2>
          </div>
          <div className={`px-3 py-1.5 rounded-lg text-sm font-semibold ${returnEligible ? 'bg-green-500/20 text-green-200' : 'bg-red-500/20 text-red-200'}`}>
            {returnEligible ? '✓ Return Eligible' : '✗ Not Eligible'}
          </div>
        </div>
      </div>

      <div className="p-6 space-y-5">
        {/* Product */}
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 bg-brand-secondary/10 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-lg">📦</span>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Product</p>
            <p className="font-semibold text-gray-900">{productName}</p>
          </div>
        </div>

        {/* Status grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-gray-100">
          <div>
            <p className="text-xs text-gray-500 font-medium mb-1.5 uppercase tracking-wide">Return Window</p>
            <p className="text-sm font-semibold text-gray-800">{returnWindowDays} days</p>
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium mb-1.5 uppercase tracking-wide">Return Status</p>
            <StatusChip label={returnStatus} config={RETURN_STATUS_CONFIG} />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium mb-1.5 uppercase tracking-wide">Refund Status</p>
            <StatusChip label={refundStatus} config={REFUND_STATUS_CONFIG} />
          </div>
        </div>

        {/* Reference number */}
        {referenceNumber && (
          <div className="bg-brand-bg rounded-lg p-4 border border-gray-200">
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Return Reference</p>
            <p className="font-bold text-brand-primary text-lg">{referenceNumber}</p>
            {submittedAt && (
              <p className="text-xs text-gray-500 mt-1">Submitted {new Date(submittedAt).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' })}</p>
            )}
          </div>
        )}

        {/* Refund timeline note */}
        {refundStatus === 'Pending' && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800">
            <strong>Expected refund:</strong> 3–5 business days after the returned item is received and inspected.
          </div>
        )}
        {refundStatus === 'Processing' && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
            <strong>Refund in progress:</strong> Your refund is being processed and should appear within 2–3 business days.
          </div>
        )}
        {refundStatus === 'Refunded' && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-sm text-green-800">
            <strong>Refund complete:</strong> Your refund has been issued. Please allow 1–2 business days for it to appear in your account.
          </div>
        )}

        {/* CTA */}
        {returnEligible && returnStatus === 'Not Started' && (
          <div className="pt-2 border-t border-gray-100">
            <button onClick={onStartReturn} className="btn-primary w-full sm:w-auto">
              ↩️ Start a Return
            </button>
          </div>
        )}
        {!returnEligible && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-800">
            <strong>Not eligible for return.</strong> This order does not qualify for a return. If you believe this is incorrect, please <a href="/help" className="underline font-medium">contact support</a>.
          </div>
        )}
      </div>
    </div>
  )
}
