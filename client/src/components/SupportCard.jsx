import { Link } from 'react-router-dom'

export default function SupportCard({ icon, title, description, buttonLabel, to, accent = false }) {
  return (
    <div className="card p-6 flex flex-col h-full">
      <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-4 text-2xl ${accent ? 'bg-brand-accent/10' : 'bg-brand-secondary/10'}`}>
        <span role="img" aria-hidden="true">{icon}</span>
      </div>
      <h2 className="text-lg font-bold text-brand-primary mb-2">{title}</h2>
      <p className="text-gray-600 text-sm leading-relaxed flex-1 mb-5">{description}</p>
      <Link
        to={to}
        className={`btn-${accent ? 'accent' : 'primary'} w-full text-center`}
      >
        {buttonLabel}
      </Link>
    </div>
  )
}
