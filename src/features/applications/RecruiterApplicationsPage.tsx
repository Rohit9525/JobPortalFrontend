import { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../shared/hooks/redux'
import { getRecruiterInboxThunk, updateStatusThunk } from '../../store/slices/applicationsSlice'
import { Clock, CheckCircle2, XCircle, Award, ChevronDown, Filter, ExternalLink, FileText } from 'lucide-react'
import { PageSpinner, EmptyState, Modal, Spinner } from '../../shared/components/ui'
import { timeAgo, STATUS_COLORS, cn } from '../../shared/utils/helpers'
import { Link } from 'react-router-dom'
import type { ApplicationResponse } from '../../core/api/services'

const STATUSES = [
  { value: 'UNDER_REVIEW', label: 'Under Review', icon: Clock },
  { value: 'SHORTLISTED', label: 'Shortlist', icon: CheckCircle2 },
  { value: 'INTERVIEW_SCHEDULED', label: 'Interview', icon: CheckCircle2 },
  { value: 'OFFERED', label: 'Offer', icon: Award },
  { value: 'REJECTED', label: 'Reject', icon: XCircle },
]

const STATUS_LABELS: Record<string, string> = {
  APPLIED: 'Applied', UNDER_REVIEW: 'Under Review', SHORTLISTED: 'Shortlisted',
  INTERVIEW_SCHEDULED: 'Interview Scheduled', OFFERED: 'Offered', REJECTED: 'Rejected', WITHDRAWN: 'Withdrawn',
}

function ApplicantCard({ app }: { app: ApplicationResponse }) {
  const dispatch = useAppDispatch()
  const [statusModalOpen, setStatusModalOpen] = useState(false)
  const [selectedStatus, setSelectedStatus] = useState('')
  const [note, setNote] = useState('')
  const [updating, setUpdating] = useState(false)

  const handleUpdateStatus = async () => {
    if (!selectedStatus) return
    setUpdating(true)
    await dispatch(updateStatusThunk({ id: app.id, status: selectedStatus, statusNote: note }))
    setUpdating(false)
    setStatusModalOpen(false)
    setNote('')
  }

  return (
    <div className="card p-5 animate-fade-in">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
              {app.applicantName || 'Applicant'}
            </h3>
            <span className={cn('badge', STATUS_COLORS[app.status])}>
              {STATUS_LABELS[app.status] || app.status}
            </span>
          </div>
          <p className="text-xs text-slate-500">{app.applicantEmail}</p>
          {app.applicantPhone && <p className="text-xs text-slate-500">{app.applicantPhone}</p>}
        </div>
        <button
          onClick={() => setStatusModalOpen(true)}
          className="btn-secondary text-xs px-3 py-1.5 flex items-center gap-1"
        >
          Update <ChevronDown className="w-3 h-3" />
        </button>
      </div>

      <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg mb-3">
        <p className="text-xs font-semibold text-slate-500 mb-0.5">Applied for</p>
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{app.jobTitle}</p>
        <p className="text-xs text-slate-500">{app.companyName}</p>
      </div>

      {app.coverLetter && (
        <details className="mb-3">
          <summary className="text-xs text-brand-600 cursor-pointer font-medium hover:underline">
            View cover letter
          </summary>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 leading-relaxed line-clamp-4">{app.coverLetter}</p>
        </details>
      )}

      <div className="flex items-center justify-between text-xs text-slate-400">
        <span>Applied {timeAgo(app.appliedAt)}</span>
        <div className="flex items-center gap-3">
          {app.resumeUrl && (
            <a href={app.resumeUrl} target="_blank" rel="noopener noreferrer"
              className="flex items-center gap-1 text-brand-600 hover:underline">
              <FileText className="w-3 h-3" /> Resume
            </a>
          )}
          <Link to={`/jobs/${app.jobId}`} className="flex items-center gap-1 text-brand-600 hover:underline">
            <ExternalLink className="w-3 h-3" /> Job
          </Link>
        </div>
      </div>

      <Modal open={statusModalOpen} onClose={() => setStatusModalOpen(false)} title="Update Application Status">
        <div className="space-y-4">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
              {app.applicantName} — {app.jobTitle}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {STATUSES.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  onClick={() => setSelectedStatus(value)}
                  className={cn(
                    'flex items-center gap-2 p-3 rounded-xl border text-sm font-medium transition-all',
                    selectedStatus === value
                      ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300'
                      : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-brand-300',
                  )}
                >
                  <Icon className="w-4 h-4" /> {label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Note to applicant (optional)</label>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              placeholder="Add a note for the applicant..."
              className="input-field resize-none"
            />
          </div>
          <div className="flex gap-3">
            <button onClick={() => setStatusModalOpen(false)} className="btn-secondary flex-1">Cancel</button>
            <button
              onClick={handleUpdateStatus}
              disabled={!selectedStatus || updating}
              className="btn-primary flex-1"
            >
              {updating ? <Spinner size="sm" /> : 'Update Status'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default function RecruiterApplicationsPage() {
  const dispatch = useAppDispatch()
  const { recruiterInbox, loading } = useAppSelector((s) => s.applications)
  const [filterStatus, setFilterStatus] = useState('')

  useEffect(() => { dispatch(getRecruiterInboxThunk({})) }, [dispatch])

  const filtered = filterStatus ? recruiterInbox.filter((a) => a.status === filterStatus) : recruiterInbox

  if (loading && recruiterInbox.length === 0) return <PageSpinner />

  return (
    <div className="py-8">
      <div className="page-container">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="section-title mb-1">Applications Inbox</h1>
            <p className="text-slate-500 text-sm">{recruiterInbox.length} total applications</p>
          </div>
        </div>

        {/* Filter bar */}
        <div className="card p-3 mb-6 flex items-center gap-2 flex-wrap">
          <Filter className="w-4 h-4 text-slate-400 ml-1" />
          {['', 'APPLIED', 'UNDER_REVIEW', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'OFFERED', 'REJECTED'].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                filterStatus === s
                  ? 'bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300'
                  : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800',
              )}
            >
              {s === '' ? 'All' : STATUS_LABELS[s] || s}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            title="No applications yet"
            description="Applications to your jobs will appear here."
            icon={<CheckCircle2 className="w-12 h-12" />}
          />
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((app) => <ApplicantCard key={app.id} app={app} />)}
          </div>
        )}
      </div>
    </div>
  )
}
