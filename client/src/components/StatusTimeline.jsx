export default function StatusTimeline({ timeline }) {
  if (!timeline || timeline.length === 0) {
    return (
      <div className="text-sm text-gray-500 italic py-2">
        Timeline not available for this order status.
      </div>
    )
  }

  return (
    <ol className="relative" aria-label="Order progress">
      {timeline.map((step, idx) => {
        const isLast = idx === timeline.length - 1
        return (
          <li key={step.label} className="flex gap-4 pb-6 last:pb-0 relative">
            {/* Vertical connector line */}
            {!isLast && (
              <div
                className={`absolute left-4 top-8 bottom-0 w-0.5 ${step.completed ? 'bg-brand-secondary' : 'bg-gray-200'}`}
                aria-hidden="true"
              />
            )}
            {/* Step indicator */}
            <div className="flex-shrink-0 relative z-10">
              {step.completed ? (
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    step.current
                      ? 'bg-brand-secondary ring-4 ring-brand-secondary/20'
                      : 'bg-brand-secondary'
                  }`}
                  aria-label={`${step.label}: completed`}
                >
                  {step.current ? (
                    <span className="w-3 h-3 bg-white rounded-full block" aria-hidden="true"></span>
                  ) : (
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
              ) : (
                <div
                  className="w-8 h-8 rounded-full border-2 border-gray-300 bg-white flex items-center justify-center"
                  aria-label={`${step.label}: pending`}
                >
                  <span className="w-2 h-2 bg-gray-300 rounded-full block" aria-hidden="true"></span>
                </div>
              )}
            </div>
            {/* Step content */}
            <div className="pt-1 flex-1">
              <span
                className={`text-sm font-semibold ${
                  step.current
                    ? 'text-brand-secondary'
                    : step.completed
                    ? 'text-gray-700'
                    : 'text-gray-400'
                }`}
              >
                {step.label}
              </span>
              {step.current && (
                <span className="ml-2 text-xs font-medium bg-brand-secondary/10 text-brand-secondary px-2 py-0.5 rounded-full">
                  Current
                </span>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
