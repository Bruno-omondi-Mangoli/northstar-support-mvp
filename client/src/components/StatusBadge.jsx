const STATUS_CONFIG = {
  Processing:       { bg: 'bg-amber-100',  text: 'text-amber-800',  dot: 'bg-amber-500'  },
  Shipped:          { bg: 'bg-blue-100',   text: 'text-blue-800',   dot: 'bg-blue-500'   },
  'In Transit':     { bg: 'bg-indigo-100', text: 'text-indigo-800', dot: 'bg-indigo-500' },
  'Out for Delivery': { bg: 'bg-purple-100', text: 'text-purple-800', dot: 'bg-purple-500' },
  Delivered:        { bg: 'bg-green-100',  text: 'text-green-800',  dot: 'bg-green-600'  },
  Cancelled:        { bg: 'bg-red-100',    text: 'text-red-800',    dot: 'bg-red-500'    },
}

export default function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || { bg: 'bg-gray-100', text: 'text-gray-700', dot: 'bg-gray-400' }
  return (
    <span className={`status-badge ${cfg.bg} ${cfg.text}`}>
      <span className={`w-2 h-2 rounded-full ${cfg.dot} flex-shrink-0`} aria-hidden="true"></span>
      {status}
    </span>
  )
}
