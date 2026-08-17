import { useState, useEffect } from 'react'
import LoadingSpinner from '../components/LoadingSpinner'
import ErrorMessage from '../components/ErrorMessage'

const STATUS_CONFIG = {
  'In Stock':     { bg: 'bg-green-100',  text: 'text-green-800',  icon: '✓' },
  'Low Stock':    { bg: 'bg-amber-100',  text: 'text-amber-800',  icon: '!' },
  'Out of Stock': { bg: 'bg-red-100',    text: 'text-red-800',    icon: '✗' },
}

function StockBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG['Out of Stock']
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold ${cfg.bg} ${cfg.text}`}>
      <span aria-hidden="true">{cfg.icon}</span>
      {status}
    </span>
  )
}

export default function StockPage() {
  const [products, setProducts] = useState([])
  const [productsLoading, setProductsLoading] = useState(true)
  const [productsError, setProductsError] = useState('')

  const [selectedProductId, setSelectedProductId] = useState('')
  const [allVariants, setAllVariants] = useState([])
  const [selectedColor, setSelectedColor] = useState('')
  const [selectedSize, setSelectedSize] = useState('')

  const [stockResult, setStockResult] = useState(null)
  const [checking, setChecking] = useState(false)
  const [stockError, setStockError] = useState('')

  // Load product list on mount
  useEffect(() => {
    fetch('/api/products')
      .then(r => r.json())
      .then(data => {
        if (data.success) setProducts(data.data)
        else setProductsError('Could not load products.')
      })
      .catch(() => setProductsError('Could not connect to the server.'))
      .finally(() => setProductsLoading(false))
  }, [])

  // When product changes, fetch all variants (no filter) to populate dropdowns
  useEffect(() => {
    if (!selectedProductId) {
      setAllVariants([])
      setSelectedColor('')
      setSelectedSize('')
      setStockResult(null)
      return
    }
    fetch(`/api/products/${selectedProductId}/stock`)
      .then(r => r.json())
      .then(data => {
        if (data.success) {
          setAllVariants(data.data.allVariants)
          setStockResult(data.data)
        }
      })
      .catch(() => {})
  }, [selectedProductId])

  // All unique colors across every variant of this product.
  const availableColors = [...new Set(allVariants.map(v => v.color).filter(Boolean))]

  /**
   * When a color is selected, restrict the available sizes to only those that exist
   * for that color — preventing the user from picking an impossible combination.
   * If no color is selected all sizes are shown.
   */
  const availableSizes = [...new Set(
    allVariants
      .filter(v => !selectedColor || v.color === selectedColor)
      .map(v => v.size)
      .filter(Boolean)
  )]

  const handleCheck = async (e) => {
    e.preventDefault()
    if (!selectedProductId) {
      setStockError('Please select a product.')
      return
    }

    setChecking(true)
    setStockError('')

    const params = new URLSearchParams()
    if (selectedColor) params.set('color', selectedColor)
    if (selectedSize) params.set('size', selectedSize)

    try {
      const res = await fetch(`/api/products/${selectedProductId}/stock?${params.toString()}`)
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message || 'Could not fetch stock.')
      setStockResult(data.data)
      setAllVariants(data.data.allVariants)
    } catch (err) {
      setStockError(err.message)
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-brand-primary mb-2">Product Availability</h1>
        <p className="text-gray-600">Check whether a product or variant is currently in stock.</p>
      </div>

      {productsLoading && <LoadingSpinner message="Loading products…" />}
      {productsError && <ErrorMessage message={productsError} />}

      {!productsLoading && !productsError && (
        <form onSubmit={handleCheck} className="card p-6 mb-8 space-y-5">
          {/* Product */}
          <div>
            <label htmlFor="product-select" className="block text-sm font-semibold text-gray-700 mb-1.5">
              Product <span className="text-red-500" aria-hidden="true">*</span>
            </label>
            <select
              id="product-select"
              value={selectedProductId}
              onChange={(e) => {
                setSelectedProductId(e.target.value)
                setSelectedColor('')
                setSelectedSize('')
                setStockResult(null)
              }}
              className="input-field"
              required
            >
              <option value="">Select a product…</option>
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.name} — ${p.price.toFixed(2)}</option>
              ))}
            </select>
          </div>

          {/* Color dropdown — shown once variants loaded */}
          {availableColors.length > 0 && (
            <div>
              <label htmlFor="color-select" className="block text-sm font-semibold text-gray-700 mb-1.5">
                Color <span className="text-gray-400 font-normal">(optional)</span>
              </label>
              <select
                id="color-select"
                value={selectedColor}
                onChange={(e) => {
                  setSelectedColor(e.target.value)
                  // Reset size selection when color changes so an invalid combination is not sent.
                  setSelectedSize('')
                }}
                className="input-field"
              >
                <option value="">All colors</option>
                {availableColors.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          )}

          {/* Size dropdown */}
          {availableSizes.length > 0 && (
            <div>
              <label htmlFor="size-select" className="block text-sm font-semibold text-gray-700 mb-1.5">
                Size <span className="text-gray-400 font-normal">(optional)</span>
              </label>
              <select
                id="size-select"
                value={selectedSize}
                onChange={(e) => setSelectedSize(e.target.value)}
                className="input-field"
              >
                <option value="">All sizes</option>
                {availableSizes.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          )}

          {stockError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700" role="alert">
              {stockError}
            </div>
          )}

          <button
            type="submit"
            disabled={checking || !selectedProductId}
            className="btn-primary w-full sm:w-auto"
          >
            {checking ? (
              <>
                <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Checking…
              </>
            ) : (
              '🔎 Check Availability'
            )}
          </button>
        </form>
      )}

      {/* Results */}
      {stockResult && (
        <div className="space-y-5">
          <div className="card p-6">
            <div className="flex items-start gap-4 mb-5">
              {/* Product icon — SVG box rather than emoji for cross-platform consistency */}
              <div className="w-12 h-12 bg-brand-secondary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <svg className="w-6 h-6 text-brand-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-bold text-brand-primary">{stockResult.product.name}</h2>
                <p className="text-sm text-gray-500">{stockResult.product.description}</p>
                <p className="text-brand-secondary font-semibold mt-1">${stockResult.product.price.toFixed(2)}</p>
              </div>
            </div>

            <h3 className="text-xs text-gray-500 font-semibold uppercase tracking-wide mb-3">
              {selectedColor || selectedSize ? 'Filtered results' : 'All variants'}
            </h3>

            {stockResult.stockItems.length === 0 ? (
              <p className="text-gray-500 text-sm bg-gray-50 p-4 rounded-lg">
                No variants matched your selection. Try a different color or size.
              </p>
            ) : (
              <div className="space-y-2">
                {stockResult.stockItems.map((item, i) => (
                  <div key={i} className="flex items-center justify-between p-3 bg-brand-bg rounded-lg border border-gray-200">
                    <div>
                      <span className="text-sm font-medium text-gray-800">
                        {[item.color, item.size && `Size ${item.size}`].filter(Boolean).join(' · ') || 'Standard'}
                      </span>
                      <span className="ml-2 text-xs text-gray-400">{item.quantity} units</span>
                    </div>
                    <StockBadge status={item.status} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* All variants accordion */}
          {stockResult.allVariants.length > stockResult.stockItems.length && (
            <details className="card p-5">
              <summary className="cursor-pointer text-sm font-semibold text-brand-primary select-none">
                View all {stockResult.allVariants.length} variants
              </summary>
              <div className="mt-4 space-y-2">
                {stockResult.allVariants.map((item, i) => (
                  <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                    <span className="text-sm text-gray-700">
                      {[item.color, item.size && `Size ${item.size}`].filter(Boolean).join(' · ')}
                      <span className="ml-2 text-xs text-gray-400">{item.quantity} units</span>
                    </span>
                    <StockBadge status={item.status} />
                  </div>
                ))}
              </div>
            </details>
          )}
        </div>
      )}

      {!stockResult && !checking && !productsLoading && (
        <div className="text-center py-12 px-6 bg-white rounded-xl border border-gray-200">
          {/* Search SVG for the empty state — distinct from the product box icon above */}
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-gray-700 mb-2">Check product availability</h2>
          <p className="text-gray-500 text-sm max-w-xs mx-auto">
            Select a product above to check current stock levels. Optionally filter by color or size.
          </p>
        </div>
      )}
    </div>
  )
}
