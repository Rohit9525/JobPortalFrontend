import { Link } from 'react-router-dom'
import { Briefcase, Users, ShieldCheck } from 'lucide-react'

export default function AboutUsPage() {
  return (
    <div className="py-12">
      <div className="page-container max-w-5xl">
        <div className="card p-8 md:p-10">
          <p className="text-sm uppercase tracking-[0.2em] text-brand-500 font-semibold mb-3">About us</p>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-4">Built to connect people with better opportunities</h1>
          <p className="text-slate-500 max-w-3xl leading-relaxed mb-8">
            TalentBridge helps job seekers, recruiters, and administrators manage hiring in one place with a clean and reliable experience.
          </p>

          <div className="grid md:grid-cols-3 gap-4 mb-8">
            <div className="card p-5">
              <Briefcase className="w-5 h-5 text-brand-500 mb-3" />
              <h2 className="font-semibold mb-2">Job discovery</h2>
              <p className="text-sm text-slate-500">Find and post jobs with a focused workflow.</p>
            </div>
            <div className="card p-5">
              <Users className="w-5 h-5 text-brand-500 mb-3" />
              <h2 className="font-semibold mb-2">Simple collaboration</h2>
              <p className="text-sm text-slate-500">Keep candidates and recruiters aligned.</p>
            </div>
            <div className="card p-5">
              <ShieldCheck className="w-5 h-5 text-brand-500 mb-3" />
              <h2 className="font-semibold mb-2">Secure accounts</h2>
              <p className="text-sm text-slate-500">Role-based access and account controls.</p>
            </div>
          </div>

          <Link to="/register" className="btn-primary inline-flex">Get Started</Link>
        </div>
      </div>
    </div>
  )
}