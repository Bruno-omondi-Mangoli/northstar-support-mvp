import StatusBadge from './StatusBadge'
import StatusTimeline from './StatusTimeline'

export default function OrderStatus({ order }) {
  const {
    orderNumber, productName, productSku, quantity,
    totalAmount, status, carrier, trackingNumber,
    estimatedDelivery, orderDate, customerName, timeline
  } = order

  return (
    <div className="card overflow-hidden">
      {/* Header banner */}
      <div className="bg-brand-primary px-6 py-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <p className="text-blue-300 text-xs font-medium uppercase tracking-wide mb-0.5">Order Details</p>
            <h2 className="text-white text-xl font-bold">Order {orderNumber}</h2>
          </div>
          <StatusBadge status={status} />
        </div>
      </div>

      <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left column — info */}
        <div className="space-y-5">
          {/* Product */}
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-brand-secondary/10 rounded-lg flex items-center justify-center flex-shrink-0 text-lg">
              📦
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">Product</p>
              <p className="font-semibold text-gray-900">{productName}</p>
              <p className="text-xs text-gray-400">SKU: {productSku} · Qty: {quantity}</p>
            </div>
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 gap-4 pt-3 border-t border-gray-100">
            {estimatedDelivery && (
              <div>
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Est. Delivery</p>
                <p className="text-sm font-semibold text-gray-800">{estimatedDelivery}</p>
              </div>
            )}
            {carrier && (
              <div>
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Carrier</p>
                <p className="text-sm font-semibold text-gray-800">{carrier}</p>
              </div>
            )}
            {trackingNumber && (
              <div>
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Tracking #</p>
                <p className="text-sm font-mono font-semibold text-gray-800 break-all">{trackingNumber}</p>
              </div>
            )}
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Order Date</p>
              <p className="text-sm font-semibold text-gray-800">
                {new Date(orderDate + 'T00:00:00').toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' })}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Order Total</p>
              <p className="text-sm font-semibold text-gray-800">${totalAmount.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-1">Customer</p>
              <p className="text-sm font-semibold text-gray-800">{customerName}</p>
            </div>
          </div>

          {/* Cancelled notice */}
          {status === 'Cancelled' && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-800">
              This order has been cancelled. If you have questions, please <a href="/help" className="underline font-medium">contact support</a>.
            </div>
          )}
        </div>

        {/* Right column — timeline */}
        {status !== 'Cancelled' && (
          <div className="border-t lg:border-t-0 lg:border-l border-gray-100 pt-5 lg:pt-0 lg:pl-6">
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wide mb-4">Shipment Progress</p>
            <StatusTimeline timeline={timeline} />
          </div>
        )}
      </div>
    </div>
  )
}
