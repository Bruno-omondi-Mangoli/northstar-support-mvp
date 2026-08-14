import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import SupportCard from '../components/SupportCard'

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
  const navigate = useNavigate()

  const handleSearch = (e) => {
    e.preventDefault()
    const q = searchValue.trim().toLowerCase()
    if (!q) return
    if (q.includes('order') || q.includes('track') || q.includes('ship') || q.includes('deliver')) {
      navigate('/track-order')
    } else if (q.includes('return') || q.includes('refund')) {
      navigate('/returns')
    } else if (q.includes('stock') || q.includes('available') || q.includes('product')) {
      navigate('/stock')
    } else {
      navigate('/help')
    }
  }

  return (
    <div className="bg-brand-bg min-h-full">
      {/* Hero section */}
      <section className="bg-gradient-to-br from-brand-primary to-brand-secondary text-white py-16 px-4">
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

          {/* Search */}
          <form onSubmit={handleSearch} role="search" className="max-w-xl mx-auto">
            <div className="relative">
              <label htmlFor="support-search" className="sr-only">Search support center</label>
              <input
                id="support-search"
                type="search"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search our support center…"
                className="w-full pl-5 pr-14 py-4 rounded-xl text-gray-900 placeholder-gray-400 text-base focus:outline-none focus:ring-2 focus:ring-brand-accent shadow-lg"
                aria-label="Search support center"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 bg-brand-secondary rounded-lg flex items-center justify-center text-white hover:bg-brand-primary transition-colors"
                aria-label="Search"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Support Cards */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <SupportCard
            icon="📦"
            title="Track My Order"
            description="Check your order status, shipping progress and estimated delivery date."
            buttonLabel="Track Order"
            to="/track-order"
          />
          <SupportCard
            icon="↩️"
            title="Returns & Refunds"
            description="Check return eligibility, start a return and view your refund status."
            buttonLabel="Manage Return"
            to="/returns"
          />
          <SupportCard
            icon="🔎"
            title="Product Availability"
            description="Check whether a product or variant is currently in stock and available to order."
            buttonLabel="Check Stock"
            to="/stock"
            accent
          />
        </div>
      </section>

      {/* Popular questions */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">Popular questions</h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {POPULAR_QUESTIONS.map(({ label, to }) => (
            <li key={label}>
              <a
                href={to}
                className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-200 hover:border-brand-secondary hover:shadow-sm transition-all text-sm font-medium text-gray-700 hover:text-brand-primary group"
              >
                <span className="text-brand-secondary group-hover:text-brand-primary transition-colors">→</span>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
