import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../shared/hooks/redux'
import { registerThunk } from '../../store/slices/authSlice'
import { authApi } from '../../core/api/services'
import { Input, Spinner } from '../../shared/components/ui'
import { Briefcase, Eye, EyeOff, User, Building2, CheckCircle2 } from 'lucide-react'
import { cn } from '../../shared/utils/helpers'
import toast from 'react-hot-toast'

const strongPasswordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .refine((value) => /[A-Z]/.test(value), { message: 'Password must include at least one uppercase letter' })
  .refine((value) => /[0-9]/.test(value), { message: 'Password must include at least one number' })
  .refine((value) => /[^A-Za-z0-9]/.test(value), { message: 'Password must include at least one special character' })

const schema = z.object({
  role: z.enum(['JOB_SEEKER', 'RECRUITER']),
  fullName: z.string().min(2, 'Full name required'),
  username: z.string().min(3, 'Username must be at least 3 chars'),
  email: z.string().email('Invalid email'),
  password: strongPasswordSchema,
  phoneNumber: z.string().regex(/^\d{10}$/, 'Phone number must be exactly 10 digits'),
  companyName: z.string().optional(),
  otp: z.string().length(6, 'OTP must be 6 digits').optional().or(z.literal('')),
}).refine((d) => d.role !== 'RECRUITER' || !!d.companyName, {
  message: 'Company name is required for recruiters',
  path: ['companyName'],
})

type FormData = z.infer<typeof schema>

export default function RegisterPage() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { loading } = useAppSelector((s) => s.auth)
  const [showPass, setShowPass] = useState(false)
  const [otpSent, setOtpSent] = useState(false)
  const [otpLoading, setOtpLoading] = useState(false)
  const [otpVerified, setOtpVerified] = useState(false)
  const [otpCooldown, setOtpCooldown] = useState(0)

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'JOB_SEEKER' },
  })

  const role = watch('role')
  const email = watch('email')
  const otp = watch('otp')

  useEffect(() => {
    if (otpCooldown <= 0) {
      return undefined
    }

    const timer = window.setInterval(() => {
      setOtpCooldown((current) => Math.max(current - 1, 0))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [otpCooldown])

  const formatCountdown = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  const sendOtp = async () => {
    if (!email || !/\S+@\S+\.\S+/.test(email)) { toast.error('Enter a valid email first'); return }
    setOtpLoading(true)
    try {
      await authApi.sendOtp(email)
      setOtpSent(true)
      setOtpCooldown(120)
      toast.success('OTP sent to your email!')
    } catch {
      toast.error('Failed to send OTP')
    } finally {
      setOtpLoading(false)
    }
  }

  const verifyOtp = async () => {
    if (!otp || otp.length !== 6) { toast.error('Enter the 6-digit OTP'); return }
    try {
      await authApi.verifyOtp(email, otp)
      setOtpVerified(true)
      toast.success('Email verified!')
    } catch {
      toast.error('Invalid OTP')
    }
  }

  const onSubmit = async (data: FormData) => {
    const res = await dispatch(registerThunk(data))
    if (registerThunk.fulfilled.match(res)) navigate('/', { replace: true })
  }

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col w-5/12 bg-gradient-to-br from-slate-900 via-brand-950 to-slate-900 p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh-gradient opacity-40" />
        <div className="relative flex items-center gap-2.5">
          <div className="w-9 h-9 bg-gradient-to-br from-brand-400 to-brand-600 rounded-xl flex items-center justify-center">
            <Briefcase className="w-5 h-5 text-white" />
          </div>
          <span className="font-display text-xl font-semibold text-white">TalentBridge</span>
        </div>
        <div className="relative flex-1 flex items-center">
          <div className="space-y-6">
          <h2 className="font-display text-3xl font-medium text-white leading-snug">
            Start your journey today
          </h2>
          <div className="space-y-3">
            {['Free account — no credit card', 'Apply to thousands of jobs', 'Get notified on application updates'].map((f) => (
              <div key={f} className="flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-brand-400 flex-shrink-0" />
                <span className="text-slate-300 text-sm">{f}</span>
              </div>
            ))}
          </div>
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12 bg-slate-50 dark:bg-slate-950 overflow-y-auto">
        <div className="w-full max-w-md animate-slide-up py-8">
          <div className="mb-6">
            <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-slate-100 mb-2">Create account</h1>
            <p className="text-slate-500 text-sm">Join TalentBridge — it's free</p>
          </div>

          {/* Role Toggle */}
          <div className="grid grid-cols-2 gap-2 mb-6 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
            {[
              { value: 'JOB_SEEKER', label: 'Job Seeker', Icon: User },
              { value: 'RECRUITER', label: 'Recruiter', Icon: Building2 },
            ].map(({ value, label, Icon }) => (
              <button
                key={value}
                type="button"
                onClick={() => setValue('role', value as 'JOB_SEEKER' | 'RECRUITER')}
                className={cn(
                  'flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all',
                  role === value
                    ? 'bg-white dark:bg-slate-700 text-brand-700 dark:text-brand-300 shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300',
                )}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Full Name" placeholder="Jane Doe" error={errors.fullName?.message} {...register('fullName')} />
            <Input label="Username" placeholder="janedoe" error={errors.username?.message} {...register('username')} />

            {/* Email + OTP */}
            <div>
              <div className="flex gap-2">
                <div className="flex-1">
                  <Input
                    label="Email address"
                    type="email"
                    placeholder="jane@example.com"
                    error={errors.email?.message}
                    {...register('email')}
                  />
                </div>
                <button
                  type="button"
                  onClick={sendOtp}
                  disabled={otpLoading || otpVerified || otpCooldown > 0}
                  className="btn-secondary text-xs px-3 self-end mb-0.5 whitespace-nowrap h-[46px]"
                >
                  {otpLoading ? (
                    <Spinner size="sm" />
                  ) : otpVerified ? (
                    '✓ Verified'
                  ) : otpCooldown > 0 ? (
                    `Resend in ${formatCountdown(otpCooldown)}`
                  ) : otpSent ? (
                    'Resend OTP'
                  ) : (
                    'Send OTP'
                  )}
                </button>
              </div>
              {otpSent && !otpVerified && (
                <div className="flex gap-2 mt-2">
                  <Input placeholder="6-digit OTP" maxLength={6} className="flex-1" {...register('otp')} />
                  <button type="button" onClick={verifyOtp} className="btn-primary px-4 h-[46px] text-sm">Verify</button>
                </div>
              )}
              {otpVerified && (
                <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Email verified
                </p>
              )}
            </div>

            <Input
              label="Password"
              type={showPass ? 'text' : 'password'}
              placeholder="Min. 8 characters"
              error={errors.password?.message}
              rightIcon={(
                <button type="button" onClick={() => setShowPass(!showPass)} className="text-slate-400 hover:text-slate-600">
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              )}
              {...register('password')}
            />

            <Input
              label="Mobile Number"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="1234567890"
              error={errors.phoneNumber?.message}
              {...register('phoneNumber')}
            />

            {role === 'RECRUITER' && (
              <Input
                label="Company Name"
                placeholder="Acme Corp"
                error={errors.companyName?.message}
                {...register('companyName')}
              />
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base mt-2">
              {loading ? <><Spinner size="sm" /> Creating account...</> : 'Create Account'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-600 font-medium hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
