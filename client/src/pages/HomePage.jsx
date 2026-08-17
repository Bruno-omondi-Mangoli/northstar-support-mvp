import { useState } from 'react'
import { Link } from 'react-router-dom'
import SupportCard from '../components/SupportCard'
import LoadingSpinner from '../components/LoadingSpinner'

/**
 * Popular-questions list with their target routes.
 * Using React Router's <Link> ensures client-side navigation (no full-page reload).
 */
const POPULAR_QUESTIONS = [
  { label: 'Where is my order?', to: '/track-order' },
  { label: 'How do I return an item?', to: '/returns' },
  { label: 'When will I receive my refund?', to: '/returns' },
  { label: 'Is my product available?', to: '/stock' },
  { label: 'My order was delivered but I never received it', to: '/help' },
  { label: 'Can I change or cancel my order?', to: '/help' },
]

export default function HomePage() {
  const [searchValue, setSearchValue] = useState('')

  // ── Inline FAQ search state ───────────────────────────────────
  /**
   * Rather than redirecting on submit, we call /api/faq/search directly and
   * display the top answer inline below the search box — giving the user an
   * immediate answer without leaving the page.
   */
  const [searchResult, setSearchResult] = useState(null)
  const [searchLoading, setSearchLoading] = useState(false)
  const [searchError, setSearchError] = useState('')

  const handleSearch = async (e) => {
    e.preventDefault()
    const q = searchValue.trim()
    if (!q) return

    setSearchLoading(true)
    setSearchError('')
    setSearchResult(null)

    try {
      const res = await fetch('/api/faq/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: q })
      })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message || 'Search failed.')
      setSearchResult(data.data)
    } catch (err) {
      setSearchError(err.message)
    } finally {
      setSearchLoading(false)
    }
  }

  const clearSearch = () => {
    setSearchValue('')
    setSearchResult(null)
    setSearchError('')
  }

  return (
    <div className="bg-brand-bg min-h-full">
      {/* Hero section */}
      <section className="bg-gradient-to-br from-brand-primary to-brand-secondary text-white pb-20 pt-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 text-sm text-blue-200 mb-6">
            <span className="w-2 h-2 bg-brand-accent rounded-full animate-pulse"></span>
            Support Center · Available 24/7
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 leading-tight">
            How can we help you today?
          </h1>
          <p className="text-lg text-blue-200 mb-8 max-w-xl mx-auto">
            Find answers quickly without waiting for a support agent.
          </p>

          {/* Search form — submits to /api/faq/search and shows inline results */}
          <form onSubmit={handleSearch} role="search" className="max-w-xl mx-auto">
            <div className="relative">
              <label htmlFor="support-search" className="sr-only">Search support center</label>
              <input
                id="support-search"
                type="search"
                value={searchValue}
                onChange={(e) => { setSearchValue(e.target.value); if (!e.target.value) clearSearch() }}
                placeholder="Search our support center…"
                className="w-full pl-5 pr-14 py-4 rounded-xl text-gray-900 placeholder-gray-400 text-base focus:outline-none focus:ring-2 focus:ring-brand-accent shadow-lg"
                aria-label="Search support center"
              />
              <button
                type="submit"
                disabled={searchLoading}
                className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-brand-secondary rounded-lg flex items-center justify-center text-white hover:bg-brand-primary transition-colors disabled:opacity-60"
                aria-label="Search"
              >
                {searchLoading
                  ? <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
                  : <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                }
              </button>
            </div>
          </form>

          {/* Inline search results shown directly beneath the search bar */}
          {(searchLoading || searchResult || searchError) && (
            <div className="max-w-xl mx-auto mt-4 text-left">
              {searchLoading && (
                <div className="bg-white/10 rounded-xl p-4 text-blue-200 text-sm text-center">
                  Searching…
                </div>
              )}

              {searchError && (
                <div className="bg-red-500/20 border border-red-400/30 rounded-xl p-4 text-sm text-red-200">
                  {searchError}
                </div>
              )}

              {searchResult && !searchLoading && (
                <div className="bg-white rounded-xl shadow-xl overflow-hidden">
                  {/* AI answer block */}
                  {searchResult.aiAnswer && (
                    <div className="p-4 border-b border-gray-100">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-sm font-bold text-brand-primary">Answer</span>
                        <span className="text-xs bg-brand-accent/15 text-brand-accent font-semibold px-2 py-0.5 rounded-full">AI</span>
                      </div>
                      <p className="text-sm text-gray-700 leading-relaxed">{searchResult.aiAnswer}</p>
                    </div>
                  )}

                  {/* Top related FAQ if available */}
                  {searchResult.relatedFaqs?.length > 0 && (
                    <div className="p-4 space-y-2">
                      <p className="text-xs text-gray-500 font-semibold uppercase tracking-wide mb-2">Related articles</p>
                      {searchResult.relatedFaqs.slice(0, 2).map(faq => (
                        <div key={faq.id} className="text-sm">
                          <p className="font-semibold text-gray-800">{faq.question}</p>
                          <p className="text-gray-500 text-xs mt-0.5 line-clamp-2">{faq.answer}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Links to self-service tools */}
                  <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
                    <Link to="/help" className="text-xs text-brand-secondary hover:text-brand-primary font-medium transition-colors">
                      See full Help Center →
                    </Link>
                    <button onClick={clearSearch} className="text-xs text-gray-400 hover:text-gray-600 transition-colors">
                      Clear
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* SVG wave divider — separates the hero from the cards section with depth */}
      <div className="overflow-hidden -mt-1 bg-brand-bg">
        <svg viewBox="0 0 1440 60" xmlns="http://www.w3.org/2000/svg" className="w-full block" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0,30 C360,60 1080,0 1440,30 L1440,60 L0,60 Z" fill="#F7F9FC" />
        </svg>
      </div>

      {/* Support Cards — overlapping the wave */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <SupportCard
            icon="box"
            title="Track My Order"
            description="Check your order status, shipping progress and estimated delivery date."
            buttonLabel="Track Order"
            to="/track-order"
          />
          <SupportCard
            icon="return"
            title="Returns & Refunds"
            description="Check return eligibility, start a return and view your refund status."
            buttonLabel="Manage Return"
            to="/returns"
          />
          <SupportCard
            icon="search"
            title="Product Availability"
            description="Check whether a product or variant is currently in stock and available to order."
            buttonLabel="Check Stock"
            to="/stock"
            accent
          />
        </div>
      </section>

      {/* Popular questions — using <Link> for client-side navigation (no full-page reload) */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Popular questions</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {POPULAR_QUESTIONS.map(({ label, to }) => (
            <li key={label}>
              <Link
                to={to}
                className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-200 hover:border-brand-secondary hover:shadow-sm transition-all text-sm font-medium text-gray-700 hover:text-brand-primary group"
              >
                <span className="text-brand-secondary group-hover:text-brand-primary transition-colors">→</span>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
