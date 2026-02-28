import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="border-t border-charcoal/10 mt-auto bg-sand/30">
      <div className="max-w-7xl mx-auto px-6 py-8 md:py-12 flex flex-col md:flex-row justify-between items-center gap-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-6 h-6 bg-charcoal rounded flex items-center justify-center text-white font-serif italic text-sm">
            E
          </div>
          <span className="font-bold tracking-tight">Echogle</span>
        </Link>
        {/* <p className="text-stone text-sm">
          © 2026 Echogle
        </p> */}
      </div>
    </footer>
  )
}
