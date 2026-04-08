import { useEffect, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../shared/hooks/redux'
import { getMyApplicationsThunk, getMyStatsThunk, withdrawThunk } from '../../store/slices/applicationsSlice'
import { Briefcase, Clock, CheckCircle2, XCircle, Award, FileText, ExternalLink, AlertTriangle } from 'lucide-react'
import { PageSpinner, EmptyState, StatsCard, Modal, Pagination } from '../../shared/components/ui'
import { timeAgo, STATUS_COLORS, cn } from '../../shared/utils/helpers'
import { Link } from 'react-router-dom'
import type { ApplicationResponse } from '../../core/api/services'

const STATUS_ICONS: Record<string, React.ReactNode> = {
  APPLIED: <Clock className="w-4 h-4" />,
  UNDER_REVIEW: <FileText className="w-4 h-4" />,
  SHORTLISTED: <CheckCircle2 className="w-4 h-4" />,
  INTERVIEW_SCHEDULED: <CheckCircle2 className="w-4 h-4" />,
  OFFERED: <Award className="w-4 h-4" />,
  REJECTED: <XCircle className="w-4 h-4" />,
  WITHDRAWN: <XCircle className="w-4 h-4" />,
}

const STATUS_LABELS: Record<string, string> = {
  APPLIED: 'Applied',
  UNDER_REVIEW: 'Under Review',
  SHORTLISTED: 'Shortlisted',
  INTERVIEW_SCHEDULED: 'Interview Scheduled',
  OFFERED: 'Offered!',
  REJECTED: 'Rejected',
  WITHDRAWN: 'Withdrawn',
}

function ApplicationCard({ app, onWithdraw }: { app: ApplicationResponse; onWithdraw: (id: number) => void }) {
  const [withdrawConfirm, setWithdrawConfirm] = useState(false)

  return (
    <div className="card p-5 animate-fade-in">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h3 className="font-display font-semibold text-slate-900 dark:text-slate-100 mb-0.5">{app.jobTitle || 'Position'}</h3>
          <p className="text-sm text-slate-500">{app.companyName || 'Company'}</p>
        </div>
        <div className={cn('badge flex items-center gap-1', STATUS_COLORS[app.status])}>
          {STATUS_ICONS[app.status]}
          {STATUS_LABELS[app.status] || app.status}
        </div>
      </div>

      {app.statusNote && (
        <div className="mb-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-lg text-sm text-slate-600 dark:text-slate-400 italic">
          "{app.statusNote}"
        </div>
      )}

      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-400 flex items-center gap-1">
          <Clock className="w-3 h-3" /> Applied {timeAgo(app.appliedAt)}
        </span>
        <div className="flex items-center gap-2">
          <Link to={`/jobs/${app.jobId}`} className="text-xs text-brand-600 hover:underline flex items-center gap-1">
            View Job <ExternalLink className="w-3 h-3" />
          </Link>
          {app.status === 'APPLIED' && (
            <button
              onClick={() => setWithdrawConfirm(true)}
              className="text-xs text-red-500 hover:text-red-700 transition-colors"
            >
              Withdraw
            </button>
          )}
        </div>
      </div>

      <Modal
        open={withdrawConfirm}
        onClose={() => setWithdrawConfirm(false)}
        title="Withdraw Application"
      >
        <div className="text-center space-y-4">
          <AlertTriangle className="w-10 h-10 text-orange-500 mx-auto" />
          <p className="text-slate-600 dark:text-slate-400">Are you sure you want to withdraw your application for <strong>{app.jobTitle}</strong>?</p>
          <div className="flex gap-3">
            <button onClick={() => setWithdrawConfirm(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={() => { onWithdraw(app.id); setWithdrawConfirm(false) }} className="btn-danger flex-1">Withdraw</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default function ApplicationsPage() {
  const dispatch = useAppDispatch()
  const { myApplications, stats, loading, totalPages } = useAppSelector((s) => s.applications)
  const [page, setPage] = useState(0)

  useEffect(() => {
    dispatch(getMyApplicationsThunk({ page, size: 10 }))
    dispatch(getMyStatsThunk())
  }, [dispatch, page])

  const handleWithdraw = (id: number) => dispatch(withdrawThunk(id))

  if (loading && myApplications.length === 0) return <PageSpinner />

  return (
    <div className="py-8">
      <div className="page-container">
        <div className="mb-8">
          <h1 className="section-title mb-1">My Applications</h1>
          <p className="text-slate-500 text-sm">Track and manage your job applications</p>
        </div>

        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
            <StatsCard label="Total Applied" value={stats.totalApplications || 0} icon={<Briefcase className="w-5 h-5" />} color="blue" />
            <StatsCard label="Under Review" value={stats.applied || 0} icon={<Clock className="w-5 h-5" />} color="orange" />
            <StatsCard label="Shortlisted" value={stats.shortlisted || 0} icon={<CheckCircle2 className="w-5 h-5" />} color="purple" />
            <StatsCard label="Offers" value={stats.offered || 0} icon={<Award className="w-5 h-5" />} color="green" />
            <StatsCard label="Rejected" value={stats.rejected || 0} icon={<XCircle className="w-5 h-5" />} color="red" />
          </div>
        )}

        {myApplications.length === 0 ? (
          <EmptyState
            title="No applications yet"
            description="Start applying to jobs to track your progress here."
            icon={<Briefcase className="w-12 h-12" />}
            action={<Link to="/jobs" className="btn-primary">Browse Jobs</Link>}
          />
        ) : (
          <>
            <div className="grid md:grid-cols-2 gap-4">
              {myApplications.map((app) => (
                <ApplicationCard key={app.id} app={app} onWithdraw={handleWithdraw} />
              ))}
            </div>
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
          </>
        )}
      </div>
    </div>
  )
}
