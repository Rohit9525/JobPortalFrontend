import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../shared/hooks/redux'
import { getMyJobsThunk, deleteJobThunk } from '../../store/slices/jobsSlice'
import { Plus, Edit2, Trash2, Eye, Users, MoreVertical, Briefcase, AlertTriangle } from 'lucide-react'
import { PageSpinner, EmptyState, Modal, Spinner } from '../../shared/components/ui'
import { timeAgo, STATUS_COLORS, cn } from '../../shared/utils/helpers'
import type { JobResponse } from '../../core/api/services'

function JobRow({ job, onDelete }: { job: JobResponse; onDelete: (id: number) => void }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [deleteConfirm, setDeleteConfirm] = useState(false)
  const dispatch = useAppDispatch()
  const [deleting, setDeleting] = useState(false)

  const handleDelete = async () => {
    setDeleting(true)
    await dispatch(deleteJobThunk(job.id))
    setDeleting(false)
    setDeleteConfirm(false)
    onDelete(job.id)
  }

  return (
    <div className="card p-5 animate-fade-in">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-display font-semibold text-slate-900 dark:text-slate-100 truncate">{job.title}</h3>
            <span className={cn('badge', STATUS_COLORS[job.status])}>{job.status}</span>
          </div>
          <p className="text-sm text-slate-500">{job.company} · {job.location}</p>
        </div>

        <div className="relative">
          <button onClick={() => setMenuOpen(!menuOpen)} className="btn-ghost p-1.5 rounded-lg">
            <MoreVertical className="w-4 h-4" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-1 w-44 card shadow-lg py-1 z-10 animate-slide-down">
              <Link
                to={`/jobs/${job.id}`}
                className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                onClick={() => setMenuOpen(false)}
              >
                <Eye className="w-4 h-4" /> View Listing
              </Link>
              <Link
                to={`/recruiter/jobs/${job.id}/edit`}
                className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                onClick={() => setMenuOpen(false)}
              >
                <Edit2 className="w-4 h-4" /> Edit Job
              </Link>
              <Link
                to={`/recruiter/applications`}
                className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                onClick={() => setMenuOpen(false)}
              >
                <Users className="w-4 h-4" /> View Applicants
              </Link>
              <button
                onClick={() => { setMenuOpen(false); setDeleteConfirm(true) }}
                className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 w-full text-left"
              >
                <Trash2 className="w-4 h-4" /> Delete
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
        <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{job.viewsCount} views</span>
        <span className="flex items-center gap-1"><Users className="w-3 h-3" />{job.applicationsCount} applicants</span>
        <span>Posted {timeAgo(job.createdAt)}</span>
      </div>

      <Modal open={deleteConfirm} onClose={() => setDeleteConfirm(false)} title="Delete Job">
        <div className="text-center space-y-4">
          <AlertTriangle className="w-10 h-10 text-red-500 mx-auto" />
          <p className="text-slate-600 dark:text-slate-400">Delete <strong>"{job.title}"</strong>? This cannot be undone and will remove all associated applications.</p>
          <div className="flex gap-3">
            <button onClick={() => setDeleteConfirm(false)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleDelete} disabled={deleting} className="btn-danger flex-1">
              {deleting ? <Spinner size="sm" /> : 'Delete Job'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default function RecruiterJobsPage() {
  const dispatch = useAppDispatch()
  const { myJobs, myJobsLoading } = useAppSelector((s) => s.jobs)

  useEffect(() => { dispatch(getMyJobsThunk({})) }, [dispatch])

  if (myJobsLoading) return <PageSpinner />

  const activeCount = myJobs.filter((j) => j.status === 'ACTIVE').length
  const totalApplicants = myJobs.reduce((sum, j) => sum + j.applicationsCount, 0)

  return (
    <div className="py-8">
      <div className="page-container">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="section-title mb-1">My Job Postings</h1>
            <p className="text-slate-500 text-sm">{myJobs.length} jobs · {activeCount} active · {totalApplicants} total applicants</p>
          </div>
          <Link to="/recruiter/post-job" className="btn-primary">
            <Plus className="w-4 h-4" /> Post New Job
          </Link>
        </div>

        {myJobs.length === 0 ? (
          <EmptyState
            title="No jobs posted yet"
            description="Post your first job to start receiving applications."
            icon={<Briefcase className="w-12 h-12" />}
            action={<Link to="/recruiter/post-job" className="btn-primary"><Plus className="w-4 h-4" /> Post a Job</Link>}
          />
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {myJobs.map((job) => (
              <JobRow key={job.id} job={job} onDelete={() => {}} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
