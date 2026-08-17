import { Link } from 'react-router-dom'
import FaqSearch from '../components/FaqSearch'

const FAQ_ITEMS = [
  {
    question: 'How do I track my order?',
    answer: 'Go to the Track Order page and enter your order number (e.g. NS1002). Your order number can be found in your confirmation email.',
    link: '/track-order',
    linkLabel: 'Track your order →'
  },
  {
    question: 'How do I return an item?',
    answer: 'Visit the Returns & Refunds page, enter your order number, and click "Start a Return". Most items are eligible for return within 30 days of purchase.',
    link: '/returns',
    linkLabel: 'Start a return →'
  },
  {
    question: 'How long does a refund take?',
    answer: 'Once we receive your returned item, refunds are processed within 3–5 business days. You will receive an email confirmation once processed.',
    link: '/returns',
    linkLabel: 'Check refund status →'
  },
  {
    question: 'Is a product I want available?',
    answer: 'Use our Stock Availability tool to check whether a product and specific variant (color, size) is currently in stock.',
    link: '/stock',
    linkLabel: 'Check stock →'
  },
  {
    question: 'Can I change or cancel my order?',
    answer: 'Orders can only be changed or cancelled while in "Processing" status. Once shipped, the order cannot be modified. Please contact our support team immediately if you need to make changes.',
    link: null,
    linkLabel: null
  },
  {
    question: 'My order shows "Delivered" but I didn\'t receive it.',
    answer: 'Please check with neighbors or your building\'s mailroom first. If the package is still missing, contact our support team within 5 days of the marked delivery date.',
    link: null,
    linkLabel: null
  },
]

function FAQItem({ question, answer, link, linkLabel }) {
  return (
    <details className="group border border-gray-200 rounded-xl overflow-hidden">
      <summary className="flex items-center justify-between p-5 cursor-pointer hover:bg-gray-50 transition-colors list-none">
        <span className="font-semibold text-gray-900 text-sm pr-4">{question}</span>
        <svg
          className="w-5 h-5 text-gray-400 flex-shrink-0 group-open:rotate-180 transition-transform duration-200"
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </summary>
      <div className="px-5 pb-5 border-t border-gray-100 pt-4">
        <p className="text-sm text-gray-600 leading-relaxed">{answer}</p>
        {link && (
          <Link to={link} className="inline-block mt-3 text-sm font-medium text-brand-secondary hover:text-brand-primary transition-colors">
            {linkLabel}
          </Link>
        )}
      </div>
    </details>
  )
}

export default function HelpPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-10 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold text-brand-primary mb-3">Help Center</h1>
        <p className="text-gray-600 max-w-xl mx-auto">
          Find answers to our most common questions below. If you can't find what you're looking for, use one of the self-service tools above.
        </p>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        {[
          { icon: '📦', label: 'Track Order', to: '/track-order' },
          { icon: '↩️', label: 'Returns & Refunds', to: '/returns' },
          { icon: '🔎', label: 'Check Stock', to: '/stock' },
        ].map(({ icon, label, to }) => (
          <Link
            key={to}
            to={to}
            className="flex items-center gap-3 p-4 bg-white border border-gray-200 rounded-xl hover:border-brand-secondary hover:shadow-sm transition-all group"
          >
            <span className="text-2xl">{icon}</span>
            <span className="font-semibold text-gray-700 group-hover:text-brand-primary text-sm transition-colors">{label}</span>
            <span className="ml-auto text-gray-300 group-hover:text-brand-secondary">→</span>
          </Link>
        ))}
      </div>

      {/* AI FAQ Search */}
      <FaqSearch />

      {/* FAQ accordion */}
      <div className="mb-10">
        <h2 className="text-lg font-bold text-gray-800 mb-5">Frequently Asked Questions</h2>
        <div className="space-y-3">
          {FAQ_ITEMS.map((item) => (
            <FAQItem key={item.question} {...item} />
          ))}
        </div>
      </div>

      {/*
        "Still need help?" section — using a lighter tinted card rather than the heavy
        bg-brand-primary block so it feels like a continuation of the page rather than
        an abrupt stop.
      */}
      <div className="bg-brand-bg border border-brand-primary/20 rounded-xl p-6 text-center">
        <h2 className="text-lg font-bold text-brand-primary mb-2">Still need help?</h2>
        <p className="text-gray-500 text-sm mb-5">Our support team is available Monday–Friday, 9am–6pm EST.</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a href="mailto:support@northstar.com" className="btn-primary">
            📧 Email Support
          </a>
          <a href="tel:+18006678788" className="btn-secondary">
            📞 Call Us
          </a>
        </div>
      </div>
    </div>
  )
}
