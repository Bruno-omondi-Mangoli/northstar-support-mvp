export default function LoadingSpinner({ message = 'Loading…' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4" role="status" aria-live="polite">
      <div className="relative w-12 h-12">
        <div className="w-12 h-12 rounded-full border-4 border-gray-200"></div>
        <div className="w-12 h-12 rounded-full border-4 border-brand-secondary border-t-transparent animate-spin absolute inset-0"></div>
      </div>
      <p className="text-gray-500 text-sm font-medium">{message}</p>
    </div>
  )
}
