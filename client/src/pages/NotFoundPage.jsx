import { Link } from 'react-router-dom'

/**
 * NotFoundPage — rendered for any route that doesn't match a known path.
 * Provides friendly messaging and direct links back to the main support tools
 * so the user is never stuck on a dead end.
 */
export default function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-16">
      <div className="text-center max-w-md">
        {/* Large subtle 404 numeral */}
        <p className="text-8xl font-black text-brand-primary/10 leading-none mb-4" aria-hidden="true">404</p>

        <div className="w-16 h-16 bg-brand-secondary/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-8 h-8 text-brand-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>

        <h1 className="text-2xl font-bold text-brand-primary mb-2">Page not found</h1>
        <p className="text-gray-500 text-sm mb-8">
          The page you're looking for doesn't exist or may have been moved.
          Use one of the links below to get back on track.
        </p>

        {/* Quick-links back to the main support tools */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
          <Link to="/" className="btn-primary">Go to Support Home</Link>
          <Link to="/help" className="btn-secondary">Help Center</Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { to: '/track-order', label: 'Track Order' },
            { to: '/returns',     label: 'Returns' },
            { to: '/stock',       label: 'Check Stock' },
          ].map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className="text-sm text-brand-secondary hover:text-brand-primary font-medium hover:underline underline-offset-2 transition-colors"
            >
              {label} →
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
