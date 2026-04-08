import { Link } from 'react-router-dom'
import { Briefcase, Github, Twitter, Linkedin } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-slate-900 dark:bg-slate-950 text-slate-400 mt-auto">
      <div className="page-container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2.5 mb-3">
              <div className="w-8 h-8 bg-gradient-to-br from-brand-500 to-brand-700 rounded-lg flex items-center justify-center">
                <Briefcase className="w-4 h-4 text-white" />
              </div>
              <span className="font-display text-lg font-semibold text-white">
                Talent<span className="text-brand-400">Bridge</span>
              </span>
            </div>
            <p className="text-sm text-slate-500 max-w-xs leading-relaxed">
              Connecting exceptional talent with outstanding opportunities. Build your career or find your next hire.
            </p>
            <div className="flex items-center gap-3 mt-4">
              {[Github, Twitter, Linkedin].map((Icon, i) => (
                <button key={i} className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors">
                  <Icon className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-300 mb-3">Job Seekers</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/jobs" className="hover:text-slate-200 transition-colors">Browse Jobs</Link></li>
              <li><Link to="/register" className="hover:text-slate-200 transition-colors">Create Account</Link></li>
              <li><Link to="/applications" className="hover:text-slate-200 transition-colors">My Applications</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-300 mb-3">Recruiters</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/recruiter/post-job" className="hover:text-slate-200 transition-colors">Post a Job</Link></li>
              <li><Link to="/recruiter/jobs" className="hover:text-slate-200 transition-colors">Manage Jobs</Link></li>
              <li><Link to="/recruiter/applications" className="hover:text-slate-200 transition-colors">View Applications</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
          <p>© 2024 TalentBridge. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-slate-200 transition-colors">Privacy</a>
            <a href="#" className="hover:text-slate-200 transition-colors">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  )
}
