import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, useParams } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '../../shared/hooks/redux'
import { createJobThunk, updateJobThunk, getJobByIdThunk } from '../../store/slices/jobsSlice'
import { Input, Textarea, Select, Spinner, PageSpinner } from '../../shared/components/ui'
import { ArrowLeft, Briefcase } from 'lucide-react'

const jobTypeSchema = z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP', 'FREELANCE'])
const experienceLevelSchema = z.enum(['ENTRY', 'JUNIOR', 'MID', 'SENIOR', 'LEAD'])
const currencySchema = z.enum(['USD', 'EUR', 'GBP', 'INR'])

const positiveMoney = z.coerce
  .number({ invalid_type_error: 'Enter a valid salary amount' })
  .nonnegative('Salary cannot be negative')
  .optional()

const schema = z.object({
  title: z.string().trim().min(5, 'Job title must be at least 5 characters').max(120, 'Job title must be 120 characters or less'),
  description: z.string().trim().min(80, 'Description must be at least 80 characters').max(4000, 'Description must be 4000 characters or less'),
  company: z.string().trim().min(2, 'Company name is required').max(100, 'Company name must be 100 characters or less'),
  location: z.string().trim().min(2, 'Location is required').max(120, 'Location must be 120 characters or less'),
  jobType: jobTypeSchema,
  experienceLevel: experienceLevelSchema,
  category: z.string().trim().max(80, 'Category must be 80 characters or less').optional().or(z.literal('')),
  skills: z.string().trim().max(500, 'Skills must be 500 characters or less').optional().or(z.literal('')),
  requirements: z.string().trim().max(2000, 'Requirements must be 2000 characters or less').optional().or(z.literal('')),
  responsibilities: z.string().trim().max(2000, 'Responsibilities must be 2000 characters or less').optional().or(z.literal('')),
  salaryMin: positiveMoney,
  salaryMax: positiveMoney,
  salaryCurrency: currencySchema.default('USD'),
  isRemote: z.boolean().optional(),
  applicationDeadline: z
    .string()
    .optional()
    .or(z.literal(''))
    .refine((value) => !value || !Number.isNaN(Date.parse(value)), { message: 'Enter a valid deadline date' })
    .refine((value) => !value || new Date(value).getTime() > Date.now(), { message: 'Deadline must be in the future' }),
})
  .refine((data) => data.salaryMin == null || data.salaryMax == null || data.salaryMax >= data.salaryMin, {
    message: 'Max salary must be greater than or equal to min salary',
    path: ['salaryMax'],
  })

type FormData = z.infer<typeof schema>

const JOB_TYPES = [
  { value: 'FULL_TIME', label: 'Full Time' },
  { value: 'PART_TIME', label: 'Part Time' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'INTERNSHIP', label: 'Internship' },
  { value: 'FREELANCE', label: 'Freelance' },
]

const EXP_LEVELS = [
  { value: 'ENTRY', label: 'Entry Level' },
  { value: 'JUNIOR', label: 'Junior' },
  { value: 'MID', label: 'Mid Level' },
  { value: 'SENIOR', label: 'Senior' },
  { value: 'LEAD', label: 'Lead / Principal' },
]

const CATEGORIES = [
  { value: 'Technology', label: 'Technology' },
  { value: 'Finance', label: 'Finance' },
  { value: 'Healthcare', label: 'Healthcare' },
  { value: 'Marketing', label: 'Marketing' },
  { value: 'Sales', label: 'Sales' },
  { value: 'Design', label: 'Design' },
  { value: 'Engineering', label: 'Engineering' },
  { value: 'Data Science', label: 'Data Science' },
  { value: 'Human Resources', label: 'Human Resources' },
  { value: 'Operations', label: 'Operations' },
  { value: 'Legal', label: 'Legal' },
  { value: 'Education', label: 'Education' },
  { value: 'Customer Service', label: 'Customer Service' },
  { value: 'General', label: 'General' },
]

export default function PostJobPage() {
  const { id } = useParams<{ id?: string }>()
  const isEdit = !!id
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { loading, currentJob } = useAppSelector((s) => s.jobs)
  const { user } = useAppSelector((s) => s.auth)

  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { salaryCurrency: 'USD', isRemote: false },
  })

  const isRemote = watch('isRemote')

  useEffect(() => {
    if (isEdit && id) dispatch(getJobByIdThunk(Number(id)))
  }, [isEdit, id, dispatch])

  useEffect(() => {
    if (isEdit && currentJob) {
      reset({
        title: currentJob.title,
        description: currentJob.description,
        company: currentJob.company,
        location: currentJob.location,
        jobType: currentJob.jobType,
        experienceLevel: currentJob.experienceLevel,
        category: currentJob.category || '',
        skills: currentJob.skills || '',
        requirements: currentJob.requirements || '',
        responsibilities: currentJob.responsibilities || '',
        salaryMin: currentJob.salaryMin,
        salaryMax: currentJob.salaryMax,
        salaryCurrency: currentJob.salaryCurrency || 'USD',
        isRemote: currentJob.isRemote,
      })
    } else if (!isEdit && user?.companyName) {
      setValue('company', user.companyName)
    }
  }, [currentJob, isEdit, reset, user, setValue])

  const onSubmit = async (data: FormData) => {
    const payload = {
      ...data,
      applicationDeadline: data.applicationDeadline ? new Date(data.applicationDeadline).toISOString() : undefined,
    }
    let res
    if (isEdit && id) {
      res = await dispatch(updateJobThunk({ id: Number(id), data: payload }))
      if (updateJobThunk.fulfilled.match(res)) navigate('/recruiter/jobs')
    } else {
      res = await dispatch(createJobThunk(payload))
      if (createJobThunk.fulfilled.match(res)) navigate('/recruiter/jobs')
    }
  }

  if (isEdit && loading && !currentJob) return <PageSpinner />

  return (
    <div className="py-8">
      <div className="page-container max-w-3xl">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          Back
        </button>

        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 bg-brand-100 dark:bg-brand-900/40 rounded-xl flex items-center justify-center">
            <Briefcase className="w-5 h-5 text-brand-600 dark:text-brand-400" />
          </div>
          <div>
            <h1 className="section-title">{isEdit ? 'Edit Job' : 'Post a New Job'}</h1>
            <p className="text-slate-500 text-sm">{isEdit ? 'Update your job listing' : 'Fill in the details to attract great candidates'}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Basic Info */}
          <div className="card p-6 space-y-5">
            <h2 className="font-semibold text-slate-700 dark:text-slate-300">Basic Information</h2>
            <Input label="Job Title *" placeholder="e.g. Senior React Developer" error={errors.title?.message} hint="5-120 characters" {...register('title')} />
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Company *" placeholder="Acme Corp" error={errors.company?.message} {...register('company')} />
              <Input label="Location *" placeholder="New York, NY or Remote" error={errors.location?.message} {...register('location')} />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Select label="Job Type *" options={JOB_TYPES} placeholder="Select type" error={errors.jobType?.message} {...register('jobType')} />
              <Select label="Experience Level *" options={EXP_LEVELS} placeholder="Select level" error={errors.experienceLevel?.message} {...register('experienceLevel')} />
            </div>
            <Select label="Category" options={CATEGORIES} placeholder="Select category" {...register('category')} />

            <label className="flex items-center gap-3 cursor-pointer">
              <div
                onClick={() => setValue('isRemote', !isRemote)}
                className={`w-11 h-6 rounded-full transition-colors relative ${isRemote ? 'bg-brand-500' : 'bg-slate-200 dark:bg-slate-700'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${isRemote ? 'translate-x-6' : 'translate-x-1'}`} />
              </div>
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Remote position</span>
            </label>
          </div>

          {/* Description */}
          <div className="card p-6 space-y-4">
            <h2 className="font-semibold text-slate-700 dark:text-slate-300">Job Details</h2>
            <Textarea label="Description *" rows={6} placeholder="Describe the role, team, and what you're looking for..." error={errors.description?.message} hint="At least 80 characters" {...register('description')} />
            <Textarea label="Requirements" rows={4} placeholder="List the key requirements (one per line or comma-separated)" error={errors.requirements?.message} {...register('requirements')} />
            <Textarea label="Responsibilities" rows={4} placeholder="Describe day-to-day responsibilities..." error={errors.responsibilities?.message} {...register('responsibilities')} />
            <Input label="Required Skills" placeholder="React, TypeScript, Node.js, AWS (comma-separated)" error={errors.skills?.message} {...register('skills')} />
          </div>

          {/* Salary & Deadline */}
          <div className="card p-6 space-y-4">
            <h2 className="font-semibold text-slate-700 dark:text-slate-300">Compensation & Timeline</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <Input label="Min Salary" type="number" placeholder="50000" error={errors.salaryMin?.message} {...register('salaryMin')} />
              <Input label="Max Salary" type="number" placeholder="80000" error={errors.salaryMax?.message} {...register('salaryMax')} />
              <Select label="Currency" options={[
                { value: 'USD', label: 'USD ($)' },
                { value: 'EUR', label: 'EUR (€)' },
                { value: 'GBP', label: 'GBP (£)' },
                { value: 'INR', label: 'INR (₹)' },
              ]} error={errors.salaryCurrency?.message} {...register('salaryCurrency')} />
            </div>
            <Input label="Application Deadline" type="date" error={errors.applicationDeadline?.message} hint="Optional, must be a future date" {...register('applicationDeadline')} />
          </div>

          <div className="flex gap-3">
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary flex-1 sm:flex-none sm:px-8">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 py-3 text-base">
              {loading ? <><Spinner size="sm" />{isEdit ? ' Saving...' : ' Posting...'}</> : (isEdit ? 'Save Changes' : 'Post Job')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
