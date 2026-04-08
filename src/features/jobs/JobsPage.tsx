import { useEffect, useState, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../shared/hooks/redux'
import { searchJobsThunk, getCategoriesThunk } from '../../store/slices/jobsSlice'
import { Search, MapPin, Filter, X, Briefcase, Clock, DollarSign, Wifi, ChevronDown } from 'lucide-react'
import { cn, formatSalary, timeAgo, JOB_TYPE_LABELS, EXP_LEVEL_LABELS, debounce } from '../../shared/utils/helpers'
import { Pagination, EmptyState, Skeleton } from '../../shared/components/ui'
import { Link } from 'react-router-dom'
import type { JobResponse } from '../../core/api/services'

const JOB_TYPES = Object.entries(JOB_TYPE_LABELS).map(([value, label]) => ({ value, label }))
const EXP_LEVELS = Object.entries(EXP_LEVEL_LABELS).map(([value, label]) => ({ value, label }))

function JobCard({ job }: { job: JobResponse }) {
  return (
    <Link
      to={`/jobs/${job.id}`}
      className="card-hover p-5 block animate-fade-in"
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-semibold text-slate-900 dark:text-slate-100 text-base leading-snug mb-1 truncate">
            {job.title}
          </h3>
          <p className="text-sm text-slate-500 font-medium">{job.company}</p>
        </div>
        {job.isRemote && (
          <span className="badge-blue flex items-center gap-1 flex-shrink-0">
            <Wifi className="w-3 h-3" /> Remote
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 mb-4">
        <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
        <span className="flex items-center gap-1"><Briefcase className="w-3 h-3" />{JOB_TYPE_LABELS[job.jobType] || job.jobType}</span>
        {(job.salaryMin || job.salaryMax) && (
          <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />{formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}</span>
        )}
        <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{timeAgo(job.createdAt)}</span>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex flex-wrap gap-1.5">
          {job.category && <span className="badge-slate">{job.category}</span>}
          <span className="badge-blue">{EXP_LEVEL_LABELS[job.experienceLevel] || job.experienceLevel}</span>
        </div>
        <span className="text-xs text-slate-400">{job.applicationsCount} applied</span>
      </div>
    </Link>
  )
}

function SkeletonCard() {
  return (
    <div className="card p-5 space-y-3">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <div className="flex gap-3">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-3 w-20" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-20 rounded-full" />
      </div>
    </div>
  )
}

export default function JobsPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const { jobs, totalPages, totalElements, currentPage, loading, categories } = useAppSelector((s) => s.jobs)

  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '')
  const [location, setLocation] = useState(searchParams.get('location') || '')
  const [category, setCategory] = useState(searchParams.get('category') || '')
  const [jobType, setJobType] = useState('')
  const [experienceLevel, setExpLevel] = useState('')
  const [isRemote, setIsRemote] = useState(false)
  const [page, setPage] = useState(0)
  const [filtersOpen, setFiltersOpen] = useState(false)

  useEffect(() => { dispatch(getCategoriesThunk()) }, [dispatch])

  useEffect(() => {
    setKeyword(searchParams.get('keyword') || '')
    setLocation(searchParams.get('location') || '')
    setCategory(searchParams.get('category') || '')
    setJobType(searchParams.get('jobType') || '')
    setExpLevel(searchParams.get('experienceLevel') || '')
    setIsRemote(searchParams.get('isRemote') === 'true')
    const pageParam = Number(searchParams.get('page') || '0')
    setPage(Number.isFinite(pageParam) && pageParam >= 0 ? pageParam : 0)
  }, [searchParams])

  const doSearch = useCallback((params: Record<string, unknown>) => {
    dispatch(searchJobsThunk({ keyword, location, category, jobType, experienceLevel, isRemote: isRemote || undefined, page, size: 12, ...params }))
  }, [dispatch, keyword, location, category, jobType, experienceLevel, isRemote, page])

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedSearch = useCallback(debounce((params: unknown) => doSearch(params as Record<string, unknown>), 400), [doSearch])

  useEffect(() => { doSearch({}) }, [page]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setPage(0); debouncedSearch({ page: 0 }) }, [keyword, location]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setPage(0); doSearch({ page: 0 }) }, [category, jobType, experienceLevel, isRemote]) // eslint-disable-line react-hooks/exhaustive-deps

  const clearFilters = () => {
    setCategory(''); setJobType(''); setExpLevel(''); setIsRemote(false)
    navigate('/jobs', { replace: true })
  }

  const hasFilters = category || jobType || experienceLevel || isRemote

  return (
    <div className="py-8">
      <div className="page-container">
        {/* Search bar */}
        <div className="card p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 flex items-center gap-3 bg-slate-50 dark:bg-slate-800 rounded-xl px-4">
              <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Job title, skills, company..."
                className="flex-1 bg-transparent py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none"
              />
              {keyword && (
                <button
                  type="button"
                  title="Clear keyword"
                  aria-label="Clear keyword"
                  onClick={() => setKeyword('')}
                >
                  <X className="w-4 h-4 text-slate-400 hover:text-slate-600" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-3 bg-slate-50 dark:bg-slate-800 rounded-xl px-4 sm:w-48">
              <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City or remote"
                className="flex-1 bg-transparent py-3 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 outline-none"
              />
            </div>
            <button
              onClick={() => setFiltersOpen(!filtersOpen)}
              className={cn('btn-secondary flex items-center gap-2 px-4', hasFilters && 'border-brand-400 text-brand-600')}
            >
              <Filter className="w-4 h-4" />
              Filters
              {hasFilters && <span className="w-2 h-2 bg-brand-500 rounded-full" />}
              <ChevronDown className={cn('w-3 h-3 transition-transform', filtersOpen && 'rotate-180')} />
            </button>
          </div>

          {filtersOpen && (
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 animate-slide-down">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label className="label">Category</label>
                  <select
                    title="Category"
                    aria-label="Category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="input-field bg-white dark:bg-slate-800 text-sm"
                  >
                    <option value="">All Categories</option>
                    {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Job Type</label>
                  <select
                    title="Job Type"
                    aria-label="Job Type"
                    value={jobType}
                    onChange={(e) => setJobType(e.target.value)}
                    className="input-field bg-white dark:bg-slate-800 text-sm"
                  >
                    <option value="">All Types</option>
                    {JOB_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">Experience</label>
                  <select
                    title="Experience"
                    aria-label="Experience"
                    value={experienceLevel}
                    onChange={(e) => setExpLevel(e.target.value)}
                    className="input-field bg-white dark:bg-slate-800 text-sm"
                  >
                    <option value="">All Levels</option>
                    {EXP_LEVELS.map((l) => <option key={l.value} value={l.value}>{l.label}</option>)}
                  </select>
                </div>
                <div className="flex flex-col justify-end">
                  <label className="flex items-center gap-2.5 cursor-pointer mb-2">
                    <div
                      onClick={() => setIsRemote(!isRemote)}
                      className={cn('w-10 h-6 rounded-full transition-colors relative', isRemote ? 'bg-brand-500' : 'bg-slate-200 dark:bg-slate-700')}
                    >
                      <div className={cn('absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform', isRemote ? 'translate-x-5' : 'translate-x-1')} />
                    </div>
                    <span className="text-sm text-slate-700 dark:text-slate-300">Remote only</span>
                  </label>
                </div>
              </div>
              {hasFilters && (
                <button onClick={clearFilters} className="mt-3 text-sm text-red-500 hover:text-red-700 flex items-center gap-1">
                  <X className="w-3 h-3" /> Clear all filters
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-slate-500">
            {loading ? 'Searching...' : <><span className="font-semibold text-slate-900 dark:text-slate-100">{totalElements.toLocaleString()}</span> jobs found</>}
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
            : jobs.length === 0
              ? <div className="col-span-full"><EmptyState title="No jobs found" description="Try adjusting your search or filters" icon={<Briefcase className="w-12 h-12" />} /></div>
              : jobs.map((job) => <JobCard key={job.id} job={job} />)
          }
        </div>

        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      </div>
    </div>
  )
}
