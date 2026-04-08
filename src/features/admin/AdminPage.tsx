import { useEffect, useState } from 'react'
import { adminApi, authApi } from '../../core/api/services'
import { Users, Briefcase, FileText, TrendingUp, RefreshCw, Shield, ToggleLeft, Trash2 } from 'lucide-react'
import { PageSpinner, StatsCard, Avatar, Modal, Spinner } from '../../shared/components/ui'
import { timeAgo, cn } from '../../shared/utils/helpers'
import toast from 'react-hot-toast'

interface Analytics {
  totalUsers?: number
  totalJobs?: number
  totalApplications?: number
  activeJobs?: number
  jobSeekers?: number
  recruiters?: number
}

interface UserItem {
  id: number
  fullName: string
  email: string
  role: string
  isActive: boolean
  profileImageUrl?: string
  createdAt: string
}

export default function AdminPage() {
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [users, setUsers] = useState<UserItem[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [activeTab, setActiveTab] = useState<'overview' | 'users'>('overview')
  const [deleteConfirm, setDeleteConfirm] = useState<UserItem | null>(null)
  const [toggling, setToggling] = useState<number | null>(null)
  const [deleting, setDeleting] = useState(false)

  const loadData = async () => {
    setLoadingData(true)
    try {
      const [analyticsRes, usersRes] = await Promise.allSettled([
        adminApi.getAnalytics(),
        authApi.getAllUsers(0, 50),
      ])
      if (analyticsRes.status === 'fulfilled') setAnalytics(analyticsRes.value.data)
      if (usersRes.status === 'fulfilled') setUsers(usersRes.value.data?.content || [])
    } catch {
      toast.error('Failed to load admin data')
    } finally {
      setLoadingData(false)
    }
  }

  useEffect(() => { loadData() }, [])

  const handleToggleStatus = async (user: UserItem) => {
    setToggling(user.id)
    try {
      await authApi.toggleUserStatus(user.id)
      setUsers((prev) => prev.map((u) => u.id === user.id ? { ...u, isActive: !u.isActive } : u))
      toast.success(`User ${user.isActive ? 'deactivated' : 'activated'}`)
    } catch {
      toast.error('Failed to update status')
    } finally {
      setToggling(null)
    }
  }

  const handleDelete = async () => {
    if (!deleteConfirm) return
    setDeleting(true)
    try {
      await authApi.deleteUser(deleteConfirm.id)
      setUsers((prev) => prev.filter((u) => u.id !== deleteConfirm.id))
      toast.success('User deleted')
      setDeleteConfirm(null)
    } catch {
      toast.error('Failed to delete user')
    } finally {
      setDeleting(false)
    }
  }

  if (loadingData) return <PageSpinner />

  const TABS = [
    { id: 'overview', label: 'Overview' },
    { id: 'users', label: `Users (${users.length})` },
  ] as const

  return (
    <div className="py-8">
      <div className="page-container">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/40 rounded-xl flex items-center justify-center">
              <Shield className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h1 className="section-title">Admin Dashboard</h1>
              <p className="text-slate-500 text-sm">Platform overview and management</p>
            </div>
          </div>
          <button onClick={loadData} className="btn-secondary flex items-center gap-2 text-sm">
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl mb-8 w-fit">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={cn(
                'px-5 py-2 rounded-lg text-sm font-medium transition-all',
                activeTab === id ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 shadow-sm' : 'text-slate-500 hover:text-slate-700',
              )}
            >{label}</button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div className="space-y-8 animate-fade-in">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatsCard label="Total Users" value={analytics?.totalUsers ?? users.length} icon={<Users className="w-5 h-5" />} color="blue" />
              <StatsCard label="Total Jobs" value={analytics?.totalJobs ?? '—'} icon={<Briefcase className="w-5 h-5" />} color="green" />
              <StatsCard label="Applications" value={analytics?.totalApplications ?? '—'} icon={<FileText className="w-5 h-5" />} color="purple" />
              <StatsCard label="Active Jobs" value={analytics?.activeJobs ?? '—'} icon={<TrendingUp className="w-5 h-5" />} color="orange" />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="card p-5">
                <h3 className="font-semibold mb-4">User Breakdown</h3>
                {[
                  { label: 'Job Seekers', count: users.filter((u) => u.role === 'JOB_SEEKER').length, color: 'bg-brand-500' },
                  { label: 'Recruiters', count: users.filter((u) => u.role === 'RECRUITER').length, color: 'bg-purple-500' },
                  { label: 'Admins', count: users.filter((u) => u.role === 'ADMIN').length, color: 'bg-orange-500' },
                ].map(({ label, count, color }) => {
                  const total = users.length || 1
                  const filledSegments = Math.round((count / total) * 20)
                  return (
                    <div key={label} className="mb-3">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-slate-600 dark:text-slate-400">{label}</span>
                        <span className="font-semibold">{count}</span>
                      </div>
                      <div className="flex gap-0.5 h-2">
                        {Array.from({ length: 20 }).map((_, idx) => (
                          <div
                            key={`${label}-${idx}`}
                            className={`flex-1 rounded-full ${idx < filledSegments ? color : 'bg-slate-100 dark:bg-slate-800'}`}
                          />
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="card p-5">
                <h3 className="font-semibold mb-4">Recent Users</h3>
                <div className="space-y-3">
                  {users.slice(0, 5).map((u) => (
                    <div key={u.id} className="flex items-center gap-3">
                      <Avatar name={u.fullName} src={u.profileImageUrl} size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{u.fullName}</p>
                        <p className="text-xs text-slate-500">{u.role?.replace('_', ' ')}</p>
                      </div>
                      <span className="text-xs text-slate-400">{timeAgo(u.createdAt)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'users' && (
          <div className="animate-fade-in">
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900">
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">User</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Role</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden lg:table-cell">Joined</th>
                      <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                      <th className="text-right px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id} className="border-b border-slate-50 dark:border-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar name={u.fullName} src={u.profileImageUrl} size="sm" />
                            <div className="min-w-0">
                              <p className="font-medium text-slate-900 dark:text-slate-100 truncate">{u.fullName}</p>
                              <p className="text-xs text-slate-500 truncate">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 hidden md:table-cell">
                          <span className={cn('badge text-xs', u.role === 'ADMIN' ? 'badge-purple' : u.role === 'RECRUITER' ? 'badge-blue' : 'badge-slate')}>
                            {u.role?.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-500 hidden lg:table-cell">{timeAgo(u.createdAt)}</td>
                        <td className="px-4 py-3">
                          <span className={cn('badge text-xs', u.isActive ? 'badge-green' : 'badge-red')}>
                            {u.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleToggleStatus(u)}
                              disabled={toggling === u.id}
                              className="btn-ghost p-1.5 rounded-lg"
                              title={u.isActive ? 'Deactivate' : 'Activate'}
                            >
                              {toggling === u.id ? <Spinner size="sm" /> : <ToggleLeft className="w-4 h-4" />}
                            </button>
                            <button
                              onClick={() => setDeleteConfirm(u)}
                              className="btn-ghost p-1.5 rounded-lg text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20"
                              title="Delete user"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      <Modal open={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Delete User">
        <div className="text-center space-y-4">
          <p className="text-slate-600 dark:text-slate-400">
            Permanently delete <strong>{deleteConfirm?.fullName}</strong>? This action cannot be undone.
          </p>
          <div className="flex gap-3">
            <button onClick={() => setDeleteConfirm(null)} className="btn-secondary flex-1">Cancel</button>
            <button onClick={handleDelete} disabled={deleting} className="btn-danger flex-1">
              {deleting ? <Spinner size="sm" /> : 'Delete User'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
