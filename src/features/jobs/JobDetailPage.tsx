import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../shared/hooks/redux'
import { getJobByIdThunk } from '../../store/slices/jobsSlice'
import { applyThunk, applyWithResumeThunk } from '../../store/slices/applicationsSlice'
import {
  MapPin, Briefcase, Clock, DollarSign, Wifi, Users, Eye, ArrowLeft,
  Building2, Calendar, ChevronRight, Upload, FileText
} from 'lucide-react'
import {
  PageSpinner, Modal, Spinner, EmptyState, Avatar
} from '../../shared/components/ui'
import { formatSalary, timeAgo, formatDate, JOB_TYPE_LABELS, EXP_LEVEL_LABELS } from '../../shared/utils/helpers'
import { Link } from 'react-router-dom'

export default function JobDetailPage() {
  const { id } = useParams<{ id: string }>()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { currentJob, loading } = useAppSelector((s) => s.jobs)
  const { user, isAuthenticated } = useAppSelector((s) => s.auth)
  const { loading: appLoading } = useAppSelector((s) => s.applications)

  const [applyOpen, setApplyOpen] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')
  const [resume, setResume] = useState<File | null>(null)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    if (id) dispatch(getJobByIdThunk(Number(id)))
  }, [id, dispatch])

  const handleApply = async () => {
    if (!id) return
    let res
    if (resume) {
      res = await dispatch(applyWithResumeThunk({ jobId: Number(id), coverLetter, resume }))
    } else {
      res = await dispatch(applyThunk({ jobId: Number(id), coverLetter }))
    }
    if (applyThunk.fulfilled.match(res) || applyWithResumeThunk.fulfilled.match(res)) {
      setSubmitted(true)
    }
  }

  if (loading) return <PageSpinner />
  if (!currentJob) return (
    <div className="page-container py-16">
      <EmptyState title="Job not found" description="This job may have been removed or doesn't exist." />
    </div>
  )

  const job = currentJob
  const canApply = isAuthenticated && user?.role === 'JOB_SEEKER'

  return (
    <div className="py-8">
      <div className="page-container">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          Back to jobs
        </button>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header card */}
            <div className="card p-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-100 to-brand-200 dark:from-brand-900 dark:to-brand-800 flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-7 h-7 text-brand-600 dark:text-brand-300" />
                </div>
                <div className="flex-1 min-w-0">
                  <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-slate-100 mb-1">{job.title}</h1>
                  <p className="text-slate-600 dark:text-slate-400 font-medium">{job.company}</p>
                </div>
                {job.status === 'ACTIVE' ? (
                  <span className="badge-green flex-shrink-0">Active</span>
                ) : (
                  <span className="badge-red flex-shrink-0">{job.status}</span>
                )}
              </div>

              <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500 mb-4">
                <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-brand-500" />{job.location}</span>
                <span className="flex items-center gap-1.5"><Briefcase className="w-4 h-4 text-brand-500" />{JOB_TYPE_LABELS[job.jobType] || job.jobType}</span>
                <span className="flex items-center gap-1.5"><Users className="w-4 h-4 text-brand-500" />{EXP_LEVEL_LABELS[job.experienceLevel] || job.experienceLevel}</span>
                {job.isRemote && <span className="flex items-center gap-1.5"><Wifi className="w-4 h-4 text-brand-500" />Remote</span>}
                <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-brand-500" />{timeAgo(job.createdAt)}</span>
              </div>

              {(job.salaryMin || job.salaryMax) && (
                <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-semibold">
                  <DollarSign className="w-4 h-4" />
                  {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}
                </div>
              )}
            </div>

            {/* Description */}
            <div className="card p-6">
              <h2 className="font-display text-lg font-semibold mb-4">Job Description</h2>
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">{job.description}</p>
              </div>
            </div>

            {job.requirements && (
              <div className="card p-6">
                <h2 className="font-display text-lg font-semibold mb-4">Requirements</h2>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">{job.requirements}</p>
              </div>
            )}

            {job.responsibilities && (
              <div className="card p-6">
                <h2 className="font-display text-lg font-semibold mb-4">Responsibilities</h2>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">{job.responsibilities}</p>
              </div>
            )}

            {job.skills && (
              <div className="card p-6">
                <h2 className="font-display text-lg font-semibold mb-4">Required Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {job.skills.split(',').map((s) => (
                    <span key={s.trim()} className="px-3 py-1.5 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 text-sm rounded-lg font-medium">
                      {s.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Apply card */}
            <div className="card p-5 sticky top-24">
              <div className="flex items-center justify-between text-sm text-slate-500 mb-4">
                <span className="flex items-center gap-1"><Eye className="w-4 h-4" />{job.viewsCount} views</span>
                <span className="flex items-center gap-1"><Users className="w-4 h-4" />{job.applicationsCount} applied</span>
              </div>

              {canApply ? (
                <button onClick={() => setApplyOpen(true)} className="btn-primary w-full py-3 text-base">
                  Apply Now <ChevronRight className="w-4 h-4" />
                </button>
              ) : !isAuthenticated ? (
                <Link to="/login" className="btn-primary w-full py-3 text-base text-center block">
                  Sign in to Apply
                </Link>
              ) : (
                <p className="text-sm text-slate-500 text-center p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                  Only job seekers can apply
                </p>
              )}

              {job.applicationDeadline && (
                <p className="text-xs text-slate-500 text-center mt-3 flex items-center justify-center gap-1">
                  <Calendar className="w-3 h-3" />
                  Deadline: {formatDate(job.applicationDeadline)}
                </p>
              )}
            </div>

            {/* Job details card */}
            <div className="card p-5 space-y-3">
              <h3 className="font-semibold text-sm text-slate-700 dark:text-slate-300">Job Details</h3>
              {[
                { label: 'Category', value: job.category || '—' },
                { label: 'Job Type', value: JOB_TYPE_LABELS[job.jobType] || job.jobType },
                { label: 'Experience', value: EXP_LEVEL_LABELS[job.experienceLevel] || job.experienceLevel },
                { label: 'Remote', value: job.isRemote ? 'Yes' : 'On-site' },
                { label: 'Posted', value: timeAgo(job.createdAt) },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between text-sm">
                  <span className="text-slate-500">{label}</span>
                  <span className="font-medium text-slate-800 dark:text-slate-200">{value}</span>
                </div>
              ))}
            </div>

            {/* Recruiter info */}
            {job.recruiterName && (
              <div className="card p-5">
                <h3 className="font-semibold text-sm text-slate-700 dark:text-slate-300 mb-3">Posted by</h3>
                <div className="flex items-center gap-3">
                  <Avatar name={job.recruiterName} size="md" />
                  <div>
                    <p className="text-sm font-semibold">{job.recruiterName}</p>
                    <p className="text-xs text-slate-500">{job.recruiterEmail}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      <Modal open={applyOpen} onClose={() => { setApplyOpen(false); setSubmitted(false) }} title={submitted ? 'Application Submitted! 🎉' : `Apply for ${job.title}`} maxWidth="max-w-2xl">
        {submitted ? (
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">✓</span>
            </div>
            <h3 className="font-display text-xl font-semibold mb-2">You're in the running!</h3>
            <p className="text-slate-500 mb-6">Your application has been submitted to {job.company}. You'll be notified of updates.</p>
            <div className="flex gap-3 justify-center">
              <button onClick={() => setApplyOpen(false)} className="btn-secondary">Close</button>
              <Link to="/applications" className="btn-primary">Track Applications</Link>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
              <p className="font-semibold text-sm">{job.title}</p>
              <p className="text-xs text-slate-500">{job.company} · {job.location}</p>
            </div>

            <div>
              <label className="label">Cover Letter (optional)</label>
              <textarea
                value={coverLetter}
                onChange={(e) => setCoverLetter(e.target.value)}
                rows={5}
                placeholder="Tell the recruiter why you're a great fit..."
                className="input-field resize-none"
              />
            </div>

            <div>
              <label className="label">Resume (optional)</label>
              <label className={`flex items-center gap-3 p-4 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${resume ? 'border-brand-400 bg-brand-50 dark:bg-brand-900/20' : 'border-slate-200 dark:border-slate-700 hover:border-brand-300'}`}>
                <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e) => setResume(e.target.files?.[0] || null)} />
                {resume ? (
                  <><FileText className="w-5 h-5 text-brand-500" /><span className="text-sm font-medium text-brand-700 dark:text-brand-300">{resume.name}</span></>
                ) : (
                  <><Upload className="w-5 h-5 text-slate-400" /><span className="text-sm text-slate-500">Upload resume (PDF, DOC, DOCX)</span></>
                )}
              </label>
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={() => setApplyOpen(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleApply} disabled={appLoading} className="btn-primary flex-1 py-3">
                {appLoading ? <><Spinner size="sm" /> Submitting...</> : 'Submit Application'}
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
