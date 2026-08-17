import { Link } from 'react-router-dom'

export default function SupportCard({ icon, title, description, buttonLabel, to, accent = false }) {
  return (
    <div className="group card p-6 flex flex-col h-full hover:shadow-xl hover:-translate-y-1 transition-all duration-200">
      <div className={`w-14 h-14 rounded-xl flex items-center justify-center mb-4 text-2xl transition-transform duration-200 group-hover:scale-110 ${accent ? 'bg-brand-accent/10 group-hover:bg-brand-accent/20' : 'bg-brand-secondary/10 group-hover:bg-brand-secondary/20'}`}>
        <span role="img" aria-hidden="true">{icon}</span>
      </div>
      <h2 className="text-lg font-bold text-brand-primary mb-2 group-hover:text-brand-secondary transition-colors duration-200">{title}</h2>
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
