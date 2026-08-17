import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-brand-primary text-blue-200 mt-auto">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 bg-brand-accent rounded flex items-center justify-center">
                <span className="text-white font-bold text-xs">NS</span>
              </div>
              <span className="text-white font-semibold">Northstar Retail Co.</span>
            </div>
            <p className="text-sm">Your trusted retail partner for quality products and exceptional service.</p>
          </div>
          <div>
            <h3 className="text-white font-semibold mb-3 text-sm uppercase tracking-wide">Support</h3>
            <ul className="space-y-2 text-sm">
                <li><Link to="/track-order" className="hover:text-white transition-colors">Track Your Order</Link></li>
                <li><Link to="/returns" className="hover:text-white transition-colors">Returns &amp; Refunds</Link></li>
                <li><Link to="/stock" className="hover:text-white transition-colors">Stock Availability</Link></li>
                <li><Link to="/help" className="hover:text-white transition-colors">Help Center</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-white font-semibold mb-3 text-sm uppercase tracking-wide">Contact</h3>
            {/* Email and phone are wrapped in mailto/tel links so mobile users can tap to contact */}
            <ul className="space-y-2 text-sm">
              <li>
                <a href="mailto:support@northstar.com" className="hover:text-white transition-colors">
                  📧 support@northstar.com
                </a>
              </li>
              <li>
                <a href="tel:+18006678788" className="hover:text-white transition-colors">
                  📞 1-800-NORTHSTAR
                </a>
              </li>
              <li>🕐 Mon–Fri, 9am–6pm EST</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 pt-6 text-center text-xs text-blue-300">
          © {new Date().getFullYear()} Northstar Retail Co. All rights reserved. · 
          <span className="ml-1">This is a support deflection MVP demonstration.</span>
        </div>
      </div>
    </footer>
  )
}
