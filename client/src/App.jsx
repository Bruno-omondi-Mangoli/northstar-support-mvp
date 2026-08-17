import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import HomePage from './pages/HomePage'
import TrackOrderPage from './pages/TrackOrderPage'
import ReturnsPage from './pages/ReturnsPage'
import StockPage from './pages/StockPage'
import HelpPage from './pages/HelpPage'
import AdminPage from './pages/AdminPage'
import NotFoundPage from './pages/NotFoundPage'

/**
 * PageTransition — wraps the main content area and applies a CSS fade-in animation
 * every time the route changes. This makes navigating between pages feel intentional
 * and smooth rather than an abrupt instant swap.
 *
 * Implemented with a CSS animation class toggled via a ref so we avoid adding a
 * third-party animation library for a single effect.
 */
function PageTransition({ children }) {
  const location = useLocation()
  const ref = useRef(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    // Remove and re-add the class to restart the animation on each route change.
    el.classList.remove('page-fade-in')
    // Force a reflow so the browser registers the class removal before re-adding it.
    void el.offsetWidth
    el.classList.add('page-fade-in')
  }, [location.pathname])

  return (
    <main ref={ref} className="flex-1 page-fade-in">
      {children}
    </main>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <PageTransition>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/track-order" element={<TrackOrderPage />} />
            <Route path="/returns" element={<ReturnsPage />} />
            <Route path="/stock" element={<StockPage />} />
            <Route path="/help" element={<HelpPage />} />
            <Route path="/admin" element={<AdminPage />} />
            {/* Catch-all: any unrecognised path renders the 404 page */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </PageTransition>
        <Footer />
      </div>
    </BrowserRouter>
  )
}
