import { Mail, Phone, MapPin } from 'lucide-react'

export default function ContactUsPage() {
  return (
    <div className="py-12">
      <div className="page-container max-w-4xl">
        <div className="card p-8 md:p-10">
          <p className="text-sm uppercase tracking-[0.2em] text-brand-500 font-semibold mb-3">Contact us</p>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-slate-900 dark:text-slate-100 mb-4">Talk to the TalentBridge team</h1>
          <p className="text-slate-500 max-w-2xl mb-8">
            If you need help with your account, hiring workflow, or platform access, reach out using the details below.
          </p>

          <div className="grid md:grid-cols-3 gap-4">
            <div className="card p-5 flex items-start gap-3">
              <Mail className="w-5 h-5 text-brand-500 mt-1" />
              <div>
                <p className="font-semibold mb-1">Email</p>
                <p className="text-sm text-slate-500">support@talentbridge.com</p>
              </div>
            </div>
            <div className="card p-5 flex items-start gap-3">
              <Phone className="w-5 h-5 text-brand-500 mt-1" />
              <div>
                <p className="font-semibold mb-1">Phone</p>
                <p className="text-sm text-slate-500">+1 (555) 012-3456</p>
              </div>
            </div>
            <div className="card p-5 flex items-start gap-3">
              <MapPin className="w-5 h-5 text-brand-500 mt-1" />
              <div>
                <p className="font-semibold mb-1">Office</p>
                <p className="text-sm text-slate-500">Remote-first support team</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}