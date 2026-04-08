import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../shared/hooks/redux'
import { loginThunk } from '../../store/slices/authSlice'
import { Input, Spinner } from '../../shared/components/ui'
import { Briefcase, Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'

const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})
type FormData = z.infer<typeof schema>

export default function LoginPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { loading } = useAppSelector((s) => s.auth)
  const [showPass, setShowPass] = useState(false)
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/'

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    const res = await dispatch(loginThunk(data))
    if (loginThunk.fulfilled.match(res)) navigate(from, { replace: true })
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col w-1/2 bg-gradient-to-br from-slate-900 via-brand-950 to-slate-900 p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh-gradient opacity-40" />
        <div className="relative">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-9 h-9 bg-gradient-to-br from-brand-400 to-brand-600 rounded-xl flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-white" />
            </div>
            <span className="font-display text-xl font-semibold text-white">TalentBridge</span>
          </div>
        </div>
        <div className="relative flex-1 flex items-center">
          <div>
            <blockquote className="font-display text-3xl font-medium text-white leading-snug mb-6">
              "The right opportunity is waiting for you."
            </blockquote>
            <div className="flex gap-4">
              {[['10K+', 'Active Jobs'], ['50K+', 'Candidates'], ['5K+', 'Companies']].map(([n, l]) => (
                <div key={l}>
                  <p className="text-2xl font-bold text-brand-300">{n}</p>
                  <p className="text-sm text-slate-400">{l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 bg-slate-50 dark:bg-slate-950">
        <div className="w-full max-w-md animate-slide-up">
          <div className="mb-8">
            <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">Welcome back</h1>
            <p className="text-slate-500">Sign in to your TalentBridge account</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <Input
              label="Email address"
              type="email"
              placeholder="you@example.com"
              error={errors.email?.message}
              {...register('email')}
            />
            <Input
              label="Password"
              type={showPass ? 'text' : 'password'}
              placeholder="••••••••"
              error={errors.password?.message}
              rightIcon={(
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              )}
              {...register('password')}
            />

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
              {loading ? <><Spinner size="sm" /> Signing in...</> : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-500">
            Don't have an account?{' '}
            <Link to="/register" className="text-brand-600 font-medium hover:underline">Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
