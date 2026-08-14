import { useState } from 'react'
import { Link } from 'react-router-dom'
import LoadingSpinner from './LoadingSpinner'

export default function FaqSearch() {
  const [query, setQuery] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!query.trim() || query.trim().length < 2) {
      setError('Please enter at least 2 characters.')
      return
    }
    setLoading(true)
    setError('')
    setResult(null)
    try {
      const res = await fetch('/api/faq/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: query.trim() })
      })
      const data = await res.json()
      if (!res.ok || !data.success) throw new Error(data.message || 'Search failed.')
      setResult(data.data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const clear = () => { setQuery(''); setResult(null); setError('') }

  return (
    <div className="mb-10">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">🤖</span>
        <h2 className="text-lg font-bold text-gray-800">Ask a Question</h2>
        <span className="text-xs bg-brand-accent/10 text-brand-accent font-semibold px-2 py-0.5 rounded-full">
          AI-powered
        </span>
      </div>

      <form onSubmit={handleSearch} role="search" className="flex gap-2 mb-4">
        <label htmlFor="faq-search" className="sr-only">Search FAQ</label>
        <input
          id="faq-search"
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="e.g. How do I return a damaged item?"
          className="input-field flex-1"
          disabled={loading}
        />
        <button type="submit" disabled={loading || !query.trim()} className="btn-primary whitespace-nowrap">
          {loading ? (
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          )}
        </button>
      </form>

      {loading && <LoadingSpinner message="Searching…" />}

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700 mb-4" role="alert">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-4">
          {/* AI answer */}
          {result.aiAnswer && (
            <div className="bg-gradient-to-br from-brand-primary/5 to-brand-accent/5 border border-brand-primary/15 rounded-xl p-5">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-bold text-brand-primary">Answer</span>
                <span className="text-xs bg-brand-accent/15 text-brand-accent font-semibold px-2 py-0.5 rounded-full">AI</span>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed">{result.aiAnswer}</p>
            </div>
          )}

          {/* Keyword fallback notice */}
          {!result.aiAnswer && !result.aiEnabled && (
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm text-gray-600">
              <span className="font-semibold">Keyword results</span> — add an{' '}
              <code className="bg-gray-100 px-1 rounded text-xs">OPENAI_API_KEY</code> to enable AI-powered answers.
            </div>
          )}

          {/* AI error fallback */}
          {result.aiError && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-700">
              {result.aiError}
            </div>
          )}

          {/* Related FAQs */}
          {result.relatedFaqs?.length > 0 && (
            <div>
              <p className="text-xs text-gray-500 font-semibold uppercase tracking-wide mb-2">Related articles</p>
              <div className="space-y-2">
                {result.relatedFaqs.map(faq => (
                  <div key={faq.id} className="bg-white border border-gray-200 rounded-xl p-4 hover:border-brand-secondary/50 transition-colors">
                    <p className="text-sm font-semibold text-gray-800 mb-1">{faq.question}</p>
                    <p className="text-sm text-gray-600 leading-relaxed">{faq.answer}</p>
                    {faq.link && (
                      <Link to={faq.link} className="inline-block mt-2 text-sm font-medium text-brand-secondary hover:text-brand-primary transition-colors">
                        Go to {faq.link.replace('/', '')} →
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {result.relatedFaqs?.length === 0 && !result.aiAnswer && (
            <div className="text-center py-6 text-gray-500 text-sm">
              No matching articles found. Try different keywords or{' '}
              <Link to="/help" className="text-brand-secondary underline">browse the FAQ below</Link>.
            </div>
          )}

          <button onClick={clear} className="text-sm text-gray-400 hover:text-gray-600 underline transition-colors">
            Clear results
          </button>
        </div>
      )}
    </div>
  )
}
