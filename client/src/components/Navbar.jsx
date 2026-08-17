import { Link, NavLink, useLocation } from 'react-router-dom'
import { useState, useEffect } from 'react'

/**
 * Navbar — sticky top navigation with desktop nav links and a mobile hamburger menu.
 *
 * The mobile menu closes automatically whenever the route changes, including when the
 * user taps the currently-active link. This is achieved by watching useLocation() in
 * a useEffect rather than relying solely on the onClick handler.
 */
export default function Navbar() {
  const [open, setOpen] = useState(false)
  const location = useLocation()

  // Close the mobile menu on every route change (covers same-route taps too).
  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  const navItems = [
    { to: '/', label: 'Support Home' },
    { to: '/track-order', label: 'Track Order' },
    { to: '/returns', label: 'Returns & Refunds' },
    { to: '/stock', label: 'Stock Check' },
    { to: '/help', label: 'Help' },
  ]
  const adminItem = { to: '/admin', label: 'Admin' }

  return (
    <header className="bg-brand-primary shadow-md sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-8 h-8 bg-brand-accent rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">NS</span>
            </div>
            <div className="leading-tight">
              <span className="text-white font-bold text-base block">Northstar Retail Co.</span>
              <span className="text-brand-accent text-xs">Support Center</span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-brand-secondary text-white'
                      : 'text-blue-200 hover:text-white hover:bg-white/10'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          {/* Admin link — desktop only, visually separated */}
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `ml-2 px-3 py-2 rounded-lg text-xs font-semibold border transition-colors duration-150 ${
                isActive
                  ? 'border-brand-accent text-brand-accent bg-brand-accent/10'
                  : 'border-white/20 text-blue-300 hover:border-brand-accent hover:text-brand-accent'
              }`
            }
          >
            ⚙ Admin
          </NavLink>
        </nav>

          {/* Mobile hamburger */}
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden p-2 rounded-lg text-blue-200 hover:text-white hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {open
                ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              }
            </svg>
          </button>
        </div>

        {/* Mobile menu */}
        {open && (
          <nav className="md:hidden border-t border-white/10 py-2 pb-3">
            {[...navItems, { to: '/admin', label: '⚙ Admin' }].map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-2.5 text-sm font-medium rounded-lg mx-1 mb-0.5 transition-colors ${
                    isActive
                      ? 'bg-brand-secondary text-white'
                      : 'text-blue-200 hover:text-white hover:bg-white/10'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        )}
      </div>
    </header>
  )
}
