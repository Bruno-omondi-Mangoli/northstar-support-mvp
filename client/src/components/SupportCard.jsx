import { Link } from 'react-router-dom'

/**
 * SupportCard — a feature card used on the homepage to link to self-service tools.
 *
 * The `icon` prop accepts a semantic name string ('box', 'return', 'search') that
 * maps to an inline SVG. This replaces the previous emoji approach, which renders
 * inconsistently across operating systems and browsers.
 */

/** Map of icon name → SVG path(s). All icons use a 24×24 viewBox (Heroicons style). */
const ICONS = {
  box: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
  ),
  return: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
    </svg>
  ),
  search: (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  ),
}

export default function SupportCard({ icon, title, description, buttonLabel, to, accent = false }) {
  const iconEl = ICONS[icon] || null

  return (
    <div className="group card p-6 flex flex-col h-full hover:shadow-xl hover:-translate-y-1 transition-all duration-200">
      {/* Icon container — uses accent or secondary brand colour depending on the card variant */}
      <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-4 transition-all duration-200 group-hover:scale-110 ${
        accent
          ? 'bg-brand-accent/10 text-brand-accent group-hover:bg-brand-accent/20'
          : 'bg-brand-secondary/10 text-brand-secondary group-hover:bg-brand-secondary/20'
      }`}>
        {iconEl}
      </div>

      <h2 className="text-lg font-bold text-brand-primary mb-2 group-hover:text-brand-secondary transition-colors duration-200">
        {title}
      </h2>
      <p className="text-gray-600 text-sm leading-relaxed flex-1 mb-5">{description}</p>

      <Link
        to={to}
        className={`btn-${accent ? 'accent' : 'primary'} w-full text-center hover:scale-[1.02] active:scale-[0.98] transition-transform duration-150`}
      >
        {buttonLabel}
      </Link>
    </div>
  )
}
