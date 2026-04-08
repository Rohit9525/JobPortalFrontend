import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { adminApi, applicationsApi, authApi, jobsApi, type ApplicationResponse, type JobResponse, type UserResponse } from '../../core/api/services'
import { useAppSelector } from '../../shared/hooks/redux'
import { Avatar, EmptyState, PageSpinner, StatsCard } from '../../shared/components/ui'
import { cn, timeAgo } from '../../shared/utils/helpers'
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  CalendarRange,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FileText,
  HeartHandshake,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCircle2,
  Users,
  Settings2,
} from 'lucide-react'
import toast from 'react-hot-toast'

type DashboardRole = 'ADMIN' | 'RECRUITER' | 'JOB_SEEKER'

interface UserItem {
  id: number
  fullName: string
  email: string
  role: string
  isActive: boolean
  profileImageUrl?: string
  createdAt: string
}

interface JobStats {
  totalJobs?: number
  activeJobs?: number
  closedJobs?: number
  draftJobs?: number
}

interface ApplicationStats {
  totalApplications?: number
  applied?: number
  shortlisted?: number
  rejected?: number
  offered?: number
}

interface DashboardMetrics extends Partial<JobStats>, Partial<ApplicationStats> {
  totalUsers?: number
  profileCompletion?: number
}

interface ActionLink {
  label: string
  href: string
  icon: ReactNode
}

interface HeroConfig {
  title: string
  description: string
  badge: string
  heroClass: string
  primary: ActionLink
  secondary: ActionLink
}

interface DashboardState {
  metrics: DashboardMetrics
  recentJobs: JobResponse[]
  recentApplications: ApplicationResponse[]
  recentUsers: UserItem[]
  recommendedJobs: JobResponse[]
}

function normalizeRole(role?: string): DashboardRole | undefined {
  const value = role?.replace('ROLE_', '') as DashboardRole | undefined
  if (value === 'ADMIN' || value === 'RECRUITER' || value === 'JOB_SEEKER') return value
  return undefined
}

function getRoleConfig(role?: DashboardRole): HeroConfig {
  if (role === 'RECRUITER') {
    return {
      title: 'Recruiter workspace',
      description: 'Track open jobs, screen candidates, and move every role through a practical hiring flow.',
      badge: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/30',
      heroClass: 'from-emerald-950 via-slate-900 to-teal-950',
      primary: { label: 'Post a Job', href: '/recruiter/post-job', icon: <Briefcase className="w-4 h-4" /> },
      secondary: { label: 'My Jobs', href: '/recruiter/jobs', icon: <ClipboardList className="w-4 h-4" /> },
    }
  }

  if (role === 'JOB_SEEKER') {
    return {
      title: 'Career dashboard',
      description: 'See your applications, discover new matches, and keep your profile ready for better visibility.',
      badge: 'bg-blue-500/15 text-blue-200 border-blue-400/30',
      heroClass: 'from-blue-950 via-slate-900 to-cyan-950',
      primary: { label: 'Browse Jobs', href: '/jobs', icon: <Briefcase className="w-4 h-4" /> },
      secondary: { label: 'My Applications', href: '/applications', icon: <ClipboardList className="w-4 h-4" /> },
    }
  }

  return {
    title: 'Platform command center',
    description: 'Monitor users, jobs, and applications from one central view with quick action points.',
    badge: 'bg-indigo-500/15 text-indigo-200 border-indigo-400/30',
    heroClass: 'from-slate-950 via-slate-900 to-indigo-950',
    primary: { label: 'Open Admin Panel', href: '/admin', icon: <ShieldCheck className="w-4 h-4" /> },
    secondary: { label: 'Review Jobs', href: '/jobs', icon: <Briefcase className="w-4 h-4" /> },
  }
}

function getProfileCompletion(user: UserResponse | null): number {
  if (!user) return 0
  const fields = [user.profileImageUrl, user.phoneNumber, user.bio, user.location, user.companyName]
  const filled = fields.filter(Boolean).length
  return Math.round((filled / fields.length) * 100)
}

function getList<T>(payload: any): T[] {
  return Array.isArray(payload?.content) ? payload.content : []
}

function getTotal(payload: any): number {
  if (typeof payload?.totalElements === 'number') return payload.totalElements
  if (Array.isArray(payload?.content)) return payload.content.length
  return 0
}

function getMetricCards(role: DashboardRole, metrics: DashboardMetrics) {
  if (role === 'ADMIN') {
    return [
      { label: 'Total Users', value: metrics.totalUsers ?? 0, icon: <Users className="w-5 h-5" />, color: 'blue' as const },
      { label: 'Total Jobs', value: metrics.totalJobs ?? 0, icon: <Briefcase className="w-5 h-5" />, color: 'green' as const },
      { label: 'Applications', value: metrics.totalApplications ?? 0, icon: <FileText className="w-5 h-5" />, color: 'purple' as const },
      { label: 'Active Jobs', value: metrics.activeJobs ?? 0, icon: <TrendingUp className="w-5 h-5" />, color: 'orange' as const },
    ]
  }

  if (role === 'RECRUITER') {
    return [
      { label: 'Total Jobs', value: metrics.totalJobs ?? 0, icon: <Briefcase className="w-5 h-5" />, color: 'green' as const },
      { label: 'Active Jobs', value: metrics.activeJobs ?? 0, icon: <TrendingUp className="w-5 h-5" />, color: 'blue' as const },
      { label: 'Inbox Applications', value: metrics.totalApplications ?? 0, icon: <FileText className="w-5 h-5" />, color: 'purple' as const },
      { label: 'Draft Jobs', value: metrics.draftJobs ?? 0, icon: <Clock3 className="w-5 h-5" />, color: 'orange' as const },
    ]
  }

  return [
    { label: 'Applications', value: metrics.totalApplications ?? 0, icon: <ClipboardList className="w-5 h-5" />, color: 'blue' as const },
    { label: 'Shortlisted', value: metrics.shortlisted ?? 0, icon: <CheckCircle2 className="w-5 h-5" />, color: 'green' as const },
    { label: 'Offered', value: metrics.offered ?? 0, icon: <Sparkles className="w-5 h-5" />, color: 'purple' as const },
    { label: 'Profile Completion', value: `${metrics.profileCompletion ?? 0}%`, icon: <UserCircle2 className="w-5 h-5" />, color: 'orange' as const },
  ]
}

function getCompletionWidthClass(percent: number): string {
  if (percent <= 0) return 'w-0'
  if (percent <= 10) return 'w-[10%]'
  if (percent <= 20) return 'w-[20%]'
  if (percent <= 30) return 'w-[30%]'
  if (percent <= 40) return 'w-[40%]'
  if (percent <= 50) return 'w-1/2'
  if (percent <= 60) return 'w-[60%]'
  if (percent <= 70) return 'w-[70%]'
  if (percent <= 80) return 'w-[80%]'
  if (percent <= 90) return 'w-[90%]'
  return 'w-full'
}

function nextStepsFor(role: DashboardRole): ActionLink[] {
  if (role === 'ADMIN') {
    return [
      { label: 'Review all users', href: '/admin', icon: <Users className="w-4 h-4" /> },
      { label: 'Inspect live jobs', href: '/jobs', icon: <Briefcase className="w-4 h-4" /> },
      { label: 'Monitor applications', href: '/admin', icon: <FileText className="w-4 h-4" /> },
    ]
  }

  if (role === 'RECRUITER') {
    return [
      { label: 'Post a new role', href: '/recruiter/post-job', icon: <Briefcase className="w-4 h-4" /> },
      { label: 'Review applicants', href: '/recruiter/applications', icon: <HeartHandshake className="w-4 h-4" /> },
      { label: 'Open my jobs', href: '/recruiter/jobs', icon: <ClipboardList className="w-4 h-4" /> },
    ]
  }

  return [
    { label: 'Complete profile', href: '/profile', icon: <BadgeCheck className="w-4 h-4" /> },
    { label: 'Browse jobs', href: '/jobs', icon: <Briefcase className="w-4 h-4" /> },
    { label: 'Check applications', href: '/applications', icon: <CalendarRange className="w-4 h-4" /> },
  ]
}

function getSupportText(role: DashboardRole) {
  if (role === 'ADMIN') return 'Use this panel to spot growth, balance activity, and keep the marketplace healthy.'
  if (role === 'RECRUITER') return 'Focus on the roles that need attention and keep candidates moving.'
  return 'Track your applications and keep your profile strong for better matches.'
}

function getEmptyCopy(role: DashboardRole) {
  if (role === 'ADMIN') return 'No platform activity is available yet.'
  if (role === 'RECRUITER') return 'No jobs or applicants are available yet.'
  return 'No applications or recommendations are available yet.'
}

export default function DashboardPage() {
  const { user } = useAppSelector((s) => s.auth)
  const currentUser = user as UserResponse | null
  const role = normalizeRole(currentUser?.role)
  const roleConfig = getRoleConfig(role)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [state, setState] = useState<DashboardState>({
    metrics: {},
    recentJobs: [],
    recentApplications: [],
    recentUsers: [],
    recommendedJobs: [],
  })

  useEffect(() => {
    if (!currentUser || !role) return

    let active = true

    const load = async () => {
      setLoading(true)
      setError(null)

      try {
        if (role === 'ADMIN') {
          const [analyticsRes, usersRes, appsRes, jobsRes] = await Promise.allSettled([
            adminApi.getAnalytics(),
            authApi.getAllUsers(0, 5),
            applicationsApi.getAllApplications(0, 5),
            jobsApi.search({ page: 0, size: 4, sortBy: 'createdAt' }),
          ])

          if (!active) return

          const analytics = analyticsRes.status === 'fulfilled' ? analyticsRes.value.data as DashboardMetrics : {}
          const usersPage = usersRes.status === 'fulfilled' ? usersRes.value.data : undefined
          const appsPage = appsRes.status === 'fulfilled' ? appsRes.value.data : undefined
          const jobsPage = jobsRes.status === 'fulfilled' ? jobsRes.value.data : undefined

          setState({
            metrics: {
              totalUsers: analytics.totalUsers ?? getTotal(usersPage),
              totalJobs: analytics.totalJobs ?? getTotal(jobsPage),
              activeJobs: analytics.activeJobs ?? 0,
              closedJobs: analytics.closedJobs ?? 0,
              totalApplications: analytics.totalApplications ?? getTotal(appsPage),
            },
            recentUsers: getList<UserItem>(usersPage),
            recentApplications: getList<ApplicationResponse>(appsPage),
            recentJobs: [],
            recommendedJobs: [],
          })
        }

        if (role === 'RECRUITER') {
          const [jobsRes, statsRes, inboxRes] = await Promise.allSettled([
            jobsApi.getMyJobs(0, 5),
            jobsApi.getStats(),
            applicationsApi.getRecruiterInbox(0, 5),
          ])

          if (!active) return

          const jobPage = jobsRes.status === 'fulfilled' ? jobsRes.value.data : undefined
          const jobStats = statsRes.status === 'fulfilled' ? statsRes.value.data as JobStats : undefined
          const inboxPage = inboxRes.status === 'fulfilled' ? inboxRes.value.data : undefined

          setState({
            metrics: {
              totalJobs: jobStats?.totalJobs ?? 0,
              activeJobs: jobStats?.activeJobs ?? 0,
              closedJobs: jobStats?.closedJobs ?? 0,
              draftJobs: jobStats?.draftJobs ?? 0,
              totalApplications: getTotal(inboxPage),
              profileCompletion: getProfileCompletion(currentUser),
            },
            recentJobs: getList<JobResponse>(jobPage),
            recentApplications: getList<ApplicationResponse>(inboxPage),
            recentUsers: [],
            recommendedJobs: [],
          })
        }

        if (role === 'JOB_SEEKER') {
          const [statsRes, appsRes, jobsRes] = await Promise.allSettled([
            applicationsApi.getMyStats(),
            applicationsApi.getMyApplications(0, 5),
            jobsApi.search({ page: 0, size: 4, sortBy: 'createdAt' }),
          ])

          if (!active) return

          const stats = statsRes.status === 'fulfilled' ? statsRes.value.data as ApplicationStats : {}
          const appsPage = appsRes.status === 'fulfilled' ? appsRes.value.data : undefined
          const jobsPage = jobsRes.status === 'fulfilled' ? jobsRes.value.data : undefined

          setState({
            metrics: {
              totalApplications: stats.totalApplications ?? 0,
              applied: stats.applied ?? 0,
              shortlisted: stats.shortlisted ?? 0,
              rejected: stats.rejected ?? 0,
              offered: stats.offered ?? 0,
              profileCompletion: getProfileCompletion(currentUser),
            },
            recentJobs: [],
            recentApplications: getList<ApplicationResponse>(appsPage),
            recentUsers: [],
            recommendedJobs: getList<JobResponse>(jobsPage),
          })
        }
      } catch (loadError) {
        if (!active) return
        setError('Failed to load dashboard data. Please refresh.')
        toast.error('Failed to load dashboard data')
        console.error(loadError)
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()

    return () => {
      active = false
    }
  }, [currentUser, role])

  if (loading) return <PageSpinner />

  if (!currentUser || !role) {
    return (
      <div className="py-10">
        <div className="page-container max-w-5xl">
          <div className="card p-6">
            <p className="text-slate-500">Dashboard is unavailable right now.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="py-10">
      <div className="page-container max-w-6xl space-y-8">
        <section className={cn('relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br text-white shadow-2xl', roleConfig.heroClass)}>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.14),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.08),transparent_32%)]" />
          <div className="relative p-8 md:p-10 lg:p-12">
            <div className={cn('inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium mb-5', roleConfig.badge)}>
              <ShieldCheck className="w-4 h-4" />
              {role.replace('_', ' ')} dashboard
            </div>
            <h1 className="font-display text-4xl md:text-5xl font-bold tracking-tight mb-4">{roleConfig.title}</h1>
            <p className="max-w-2xl text-white/80 text-base md:text-lg leading-relaxed">{roleConfig.description}</p>
            <p className="mt-4 max-w-2xl text-sm text-white/65">{getSupportText(role)}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={roleConfig.primary.href} className="btn-primary bg-white text-slate-900 hover:bg-slate-100 px-5 py-3 text-sm inline-flex items-center gap-2">
                {roleConfig.primary.icon}
                {roleConfig.primary.label}
              </Link>
              <Link to={roleConfig.secondary.href} className="btn-ghost border border-white/20 text-white hover:bg-white/10 px-5 py-3 text-sm inline-flex items-center gap-2">
                {roleConfig.secondary.icon}
                {roleConfig.secondary.label}
              </Link>
            </div>
          </div>
        </section>

        {error && (
          <div className="card border-red-200 bg-red-50/60 p-4 text-sm text-red-700 dark:border-red-900/40 dark:bg-red-900/10 dark:text-red-300">
            {error}
          </div>
        )}

        <section className="grid gap-4 lg:grid-cols-4">
          {getMetricCards(role, state.metrics).map((metric) => (
            <StatsCard key={metric.label} label={metric.label} value={metric.value} icon={metric.icon} color={metric.color} />
          ))}
        </section>

        {role === 'ADMIN' && <AdminDashboard state={state} />}
        {role === 'RECRUITER' && <RecruiterDashboard state={state} />}
        {role === 'JOB_SEEKER' && <SeekerDashboard state={state} />}
      </div>
    </div>
  )
}

function NextStepsCard({ role, metrics }: { role: DashboardRole; metrics: DashboardMetrics }) {
  const steps = nextStepsFor(role)

  return (
    <div className="card p-6">
      <div className="flex items-center gap-2 mb-5">
        <Sparkles className="w-4 h-4 text-brand-500" />
        <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">Next steps</h2>
      </div>

      <div className="space-y-3">
        {steps.map((step, index) => (
          <Link key={step.label} to={step.href} className="group flex items-center gap-3 rounded-2xl border border-slate-100 dark:border-slate-800 p-3 hover:border-brand-200 dark:hover:border-brand-800 transition-colors">
            <div className="h-8 w-8 rounded-full bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center text-sm font-semibold text-brand-600">
              {index + 1}
            </div>
            <div className="min-w-0 flex-1 flex items-center gap-2">
              {step.icon}
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">{step.label}</p>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-brand-500 group-hover:translate-x-1 transition-all" />
          </Link>
        ))}
      </div>

      <div className="mt-6 rounded-2xl bg-slate-50 dark:bg-slate-900/60 p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center">
            <Settings2 className="w-5 h-5 text-brand-500" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">Workspace note</p>
            <p className="text-xs text-slate-500">{getSupportText(role)}</p>
          </div>
        </div>
        <p className="text-xs text-slate-500">Profile completion: {metrics.profileCompletion ?? 0}%</p>
        <div className="mt-2 h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
          <div className={cn('h-full rounded-full bg-gradient-to-r from-brand-500 to-cyan-500 transition-all', getCompletionWidthClass(metrics.profileCompletion ?? 0))} />
        </div>
      </div>
    </div>
  )
}

function AdminDashboard({ state }: { state: DashboardState }) {
  const role: DashboardRole = 'ADMIN'
  const steps = nextStepsFor(role)

  return (
    <>
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">Platform overview</h2>
              <p className="text-sm text-slate-500">Users, jobs, and applications across the platform.</p>
            </div>
            <div className="hidden md:flex items-center gap-2 text-xs text-slate-400">
              <RefreshCw className="w-4 h-4" /> Live summary
            </div>
          </div>

          {state.recentUsers.length ? (
            <div className="space-y-3">
              {state.recentUsers.map((item) => (
                <div key={item.id} className="flex items-center gap-3 rounded-2xl border border-slate-100 dark:border-slate-800 p-3">
                  <Avatar name={item.fullName} src={item.profileImageUrl} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-slate-900 dark:text-slate-100 truncate">{item.fullName}</p>
                    <p className="text-xs text-slate-500 truncate">{item.role.replace('_', ' ')}</p>
                  </div>
                  <span className={cn('badge text-xs', item.isActive ? 'badge-green' : 'badge-red')}>
                    {item.isActive ? 'Active' : 'Inactive'}
                  </span>
                  <span className="text-xs text-slate-400 hidden sm:block">{timeAgo(item.createdAt)}</span>
                </div>
              ))}

              {state.recentApplications.length > 0 && (
                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <p className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-3">Recent applications</p>
                  <div className="space-y-3">
                    {state.recentApplications.slice(0, 3).map((application) => (
                      <div key={application.id} className="flex items-center justify-between gap-4 rounded-2xl bg-slate-50 dark:bg-slate-900/60 p-3">
                        <div>
                          <p className="font-medium text-slate-900 dark:text-slate-100">{application.jobTitle}</p>
                          <p className="text-xs text-slate-500">{application.companyName}</p>
                        </div>
                        <span className="text-xs text-slate-400">{timeAgo(application.appliedAt)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <EmptyState title="No platform activity yet" description={getEmptyCopy(role)} icon={<Users className="w-8 h-8" />} />
          )}
        </div>

        <NextStepsCard role={role} metrics={state.metrics} />
      </section>

      <section className="card p-6 mt-6">
        <div className="flex items-center gap-2 mb-5">
          <FileText className="w-4 h-4 text-brand-500" />
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">Platform controls</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {steps.map((step, index) => (
            <Link key={step.label} to={step.href} className="card-hover p-4 group">
              <div className="w-11 h-11 rounded-xl bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center mb-4 text-brand-600">
                {step.icon}
              </div>
              <p className="font-semibold text-slate-900 dark:text-slate-100 mb-1">{step.label}</p>
              <p className="text-xs text-slate-500">Open action {index + 1}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}

function RecruiterDashboard({ state }: { state: DashboardState }) {
  const role: DashboardRole = 'RECRUITER'
  const steps = nextStepsFor(role)

  return (
    <>
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">Recruitment pipeline</h2>
              <p className="text-sm text-slate-500">Open roles, applicant flow, and hiring priorities.</p>
            </div>
            <div className="hidden md:flex items-center gap-2 text-xs text-slate-400">
              <RefreshCw className="w-4 h-4" /> Live summary
            </div>
          </div>

          {state.recentJobs.length ? (
            <div className="space-y-4">
              {state.recentJobs.map((job) => (
                <div key={job.id} className="rounded-2xl border border-slate-100 dark:border-slate-800 p-4 flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">{job.title}</p>
                    <p className="text-sm text-slate-500 truncate">{job.company} {job.location ? `• ${job.location}` : ''}</p>
                    <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500">
                      <span className="badge-slate">{job.jobType}</span>
                      <span className="badge-slate">{job.status}</span>
                      <span className="badge-slate">{job.applicationsCount ?? 0} applications</span>
                    </div>
                  </div>
                  <span className="text-xs text-slate-400 whitespace-nowrap">{timeAgo(job.createdAt)}</span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No active roles yet" description={getEmptyCopy(role)} icon={<Briefcase className="w-8 h-8" />} />
          )}

          {state.recentApplications.length > 0 && (
            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-400 mb-3">Recent applicants</p>
              <div className="grid md:grid-cols-2 gap-4">
                {state.recentApplications.slice(0, 4).map((application) => (
                  <div key={application.id} className="rounded-2xl border border-slate-100 dark:border-slate-800 p-4">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-slate-100">{application.applicantName}</p>
                        <p className="text-sm text-slate-500">{application.jobTitle}</p>
                      </div>
                      <span className={cn('badge text-xs', application.status === 'SHORTLISTED' ? 'badge-green' : application.status === 'REJECTED' ? 'badge-red' : 'badge-blue')}>
                        {application.status?.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <HeartHandshake className="w-4 h-4" />
                      {timeAgo(application.appliedAt)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <NextStepsCard role={role} metrics={state.metrics} />
      </section>

      <section className="card p-6 mt-6">
        <div className="flex items-center gap-2 mb-5">
          <CalendarRange className="w-4 h-4 text-brand-500" />
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">Hiring priorities</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {steps.map((step) => (
            <Link key={step.label} to={step.href} className="card-hover p-4 group">
              <div className="w-11 h-11 rounded-xl bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center mb-4 text-brand-600">
                {step.icon}
              </div>
              <p className="font-semibold text-slate-900 dark:text-slate-100 mb-1">{step.label}</p>
              <p className="text-xs text-slate-500">Move the next thing forward.</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}

function SeekerDashboard({ state }: { state: DashboardState }) {
  const role: DashboardRole = 'JOB_SEEKER'
  const steps = nextStepsFor(role)

  return (
    <>
      <section className="grid gap-6 lg:grid-cols-3">
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">Career progress</h2>
              <p className="text-sm text-slate-500">Applications, matched jobs, and profile health.</p>
            </div>
            <div className="hidden md:flex items-center gap-2 text-xs text-slate-400">
              <RefreshCw className="w-4 h-4" /> Live summary
            </div>
          </div>

          {state.recentApplications.length ? (
            <div className="space-y-4">
              {state.recentApplications.map((application) => (
                <div key={application.id} className="rounded-2xl border border-slate-100 dark:border-slate-800 p-4 flex items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-slate-100">{application.jobTitle}</p>
                    <p className="text-sm text-slate-500">{application.companyName}</p>
                    <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                      <span className={cn('badge text-xs', application.status === 'SHORTLISTED' ? 'badge-green' : application.status === 'REJECTED' ? 'badge-red' : 'badge-blue')}>
                        {application.status?.replace('_', ' ')}
                      </span>
                      <span>{timeAgo(application.appliedAt)}</span>
                    </div>
                  </div>
                  <MapPin className="w-4 h-4 text-slate-300 shrink-0 mt-1" />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title="No applications yet" description="Apply to roles that match your profile to see progress here." icon={<ClipboardList className="w-8 h-8" />} />
          )}
        </div>

        <NextStepsCard role={role} metrics={state.metrics} />
      </section>

      <section className="card p-6 mt-6">
        <div className="flex items-center gap-2 mb-5">
          <Briefcase className="w-4 h-4 text-brand-500" />
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">Recommended jobs</h2>
        </div>

        {state.recommendedJobs.length ? (
          <div className="grid md:grid-cols-2 gap-4">
            {state.recommendedJobs.map((job) => (
              <Link key={job.id} to={`/jobs/${job.id}`} className="card-hover p-4 group">
                <p className="font-semibold text-slate-900 dark:text-slate-100 line-clamp-2 mb-1">{job.title}</p>
                <p className="text-sm text-slate-500 mb-3">{job.company}</p>
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>{job.location}</span>
                  <ArrowRight className="w-4 h-4 group-hover:text-brand-500 group-hover:translate-x-1 transition-all" />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState title="No recommendations yet" description={getEmptyCopy(role)} icon={<Briefcase className="w-8 h-8" />} />
        )}
      </section>

      <section className="card p-6 mt-6">
        <div className="flex items-center gap-2 mb-5">
          <BadgeCheck className="w-4 h-4 text-brand-500" />
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">Personal growth</h2>
        </div>
        <div className="grid md:grid-cols-3 gap-4">
          {steps.map((step) => (
            <Link key={step.label} to={step.href} className="card-hover p-4 group">
              <div className="w-11 h-11 rounded-xl bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center mb-4 text-brand-600">
                {step.icon}
              </div>
              <p className="font-semibold text-slate-900 dark:text-slate-100 mb-1">{step.label}</p>
              <p className="text-xs text-slate-500">Move the next thing forward.</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  )
}
