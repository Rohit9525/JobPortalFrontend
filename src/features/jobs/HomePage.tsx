import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useMemo, useState } from 'react'
import { Search, MapPin, ArrowRight, Briefcase, Users, Building2, TrendingUp, Star, ChevronRight } from 'lucide-react'
import { useAppSelector } from '../../shared/hooks/redux'
import toast from 'react-hot-toast'

const FEATURED_CATEGORIES = [
  { label: 'Technology', icon: '💻', count: '1.2k' },
  { label: 'Design', icon: '🎨', count: '340' },
  { label: 'Marketing', icon: '📣', count: '580' },
  { label: 'Finance', icon: '💰', count: '420' },
  { label: 'Healthcare', icon: '🏥', count: '290' },
  { label: 'Data Science', icon: '📊', count: '670' },
  { label: 'Engineering', icon: '⚙️', count: '890' },
  { label: 'Sales', icon: '🚀', count: '510' },
]

type Review = {
  id: string
  name: string
  role: string
  text: string
  rating: number
  avatar: string
}

const FEEDBACK_STORAGE_KEY = 'talentbridge_feedback_reviews_v1'

const INITIAL_REVIEWS: Review[] = [
  { id: 'seed-1', name: 'Sarah Chen', role: 'Software Engineer at Google', text: 'Found my dream job in under 2 weeks. The filtering is incredible.', rating: 5, avatar: 'SC' },
  { id: 'seed-2', name: 'Marcus Reid', role: 'Product Designer at Stripe', text: 'Best job portal I\'ve used. Clean interface, great companies.', rating: 5, avatar: 'MR' },
  { id: 'seed-3', name: 'Priya Sharma', role: 'Data Scientist at Microsoft', text: 'Got 3 interview calls in my first week. Highly recommend!', rating: 5, avatar: 'PS' },
]

const toAvatar = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')

export default function HomePage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAppSelector((s) => s.auth)
  const [keyword, setKeyword] = useState('')
  const [location, setLocation] = useState('')
  const [reviewWindowStart, setReviewWindowStart] = useState(0)
  const [feedbackForm, setFeedbackForm] = useState({
    name: '',
    role: '',
    text: '',
    rating: 5,
  })
  const [userReviews, setUserReviews] = useState<Review[]>(() => {
    if (typeof window === 'undefined') return []
    try {
      const raw = window.localStorage.getItem(FEEDBACK_STORAGE_KEY)
      if (!raw) return []
      const parsed = JSON.parse(raw)
      if (!Array.isArray(parsed)) return []
      return parsed.filter((item) =>
        item
        && typeof item.id === 'string'
        && typeof item.name === 'string'
        && typeof item.role === 'string'
        && typeof item.text === 'string'
        && typeof item.avatar === 'string'
        && typeof item.rating === 'number'
        && item.rating >= 1
        && item.rating <= 5,
      ) as Review[]
    } catch {
      return []
    }
  })

  const approvedReviews = useMemo(
    () => [...INITIAL_REVIEWS, ...userReviews].filter((review) => review.rating > 2),
    [userReviews],
  )

  const visibleReviews = useMemo(() => {
    if (approvedReviews.length <= 3) return approvedReviews
    const picks: Review[] = []
    for (let i = 0; i < 3; i += 1) {
      picks.push(approvedReviews[(reviewWindowStart + i) % approvedReviews.length])
    }
    return picks
  }, [approvedReviews, reviewWindowStart])

  useEffect(() => {
    if (approvedReviews.length <= 3) {
      setReviewWindowStart(0)
      return undefined
    }

    const timer = window.setInterval(() => {
      setReviewWindowStart((current) => (current + 1) % approvedReviews.length)
    }, 5000)

    return () => window.clearInterval(timer)
  }, [approvedReviews.length])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!keyword.trim() && !location.trim()) {
      toast.error('Enter a job title, keyword, or location to search')
      return
    }
    const params = new URLSearchParams()
    if (keyword) params.set('keyword', keyword)
    if (location) params.set('location', location)
    navigate(`/jobs?${params.toString()}`)
  }

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const name = feedbackForm.name.trim()
    const role = feedbackForm.role.trim()
    const text = feedbackForm.text.trim()

    if (!name || !role || !text) {
      toast.error('Please fill name, role, and feedback')
      return
    }

    if (text.length < 10) {
      toast.error('Feedback must be at least 10 characters')
      return
    }

    if (feedbackForm.rating < 1 || feedbackForm.rating > 5) {
      toast.error('Rating must be between 1 and 5')
      return
    }

    const review: Review = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name,
      role,
      text,
      rating: feedbackForm.rating,
      avatar: toAvatar(name) || 'TB',
    }

    setUserReviews((prev) => {
      const next = [review, ...prev]
      window.localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(next))
      return next
    })

    setFeedbackForm({ name: '', role: '', text: '', rating: 5 })
    toast.success('Thanks for sharing your feedback!')
  }

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-slate-900 via-brand-950 to-slate-900 text-white py-24 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-mesh-gradient opacity-50" />
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-600/10 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-brand-400/10 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2" />

        <div className="page-container relative">
          <div className="max-w-3xl mx-auto text-center animate-slide-up">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-brand-500/20 border border-brand-500/30 rounded-full text-brand-300 text-sm font-medium mb-6">
              <TrendingUp className="w-4 h-4" />
              Over 10,000 active opportunities
            </div>
            <h1 className="font-display text-5xl lg:text-6xl font-bold leading-tight mb-6 text-balance">
              Find Your Next{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 to-brand-500">
                Dream Role
              </span>
            </h1>
            <p className="text-slate-400 text-lg lg:text-xl mb-10 max-w-2xl mx-auto text-balance">
              Connect with top companies and opportunities that match your skills, experience and ambitions.
            </p>

            {/* Search bar */}
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto">
              <div className="flex-1 flex items-center gap-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4">
                <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
                <input
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Job title, keyword..."
                  className="flex-1 bg-transparent py-3.5 text-white placeholder-slate-400 outline-none text-sm"
                />
              </div>
              <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 sm:w-48">
                <MapPin className="w-5 h-5 text-slate-400 flex-shrink-0" />
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Location"
                  className="flex-1 bg-transparent py-3.5 text-white placeholder-slate-400 outline-none text-sm"
                />
              </div>
              <button type="submit" className="btn-primary px-6 py-3.5 text-sm whitespace-nowrap">
                Search Jobs <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm text-slate-500">
              <span>Popular:</span>
              {['React Developer', 'Product Manager', 'Data Engineer', 'UI/UX Designer'].map((q) => (
                <button
                  key={q}
                  onClick={() => navigate(`/jobs?keyword=${encodeURIComponent(q)}`)}
                  className="text-brand-400 hover:text-brand-300 hover:underline transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800">
        <div className="page-container py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { icon: Briefcase, value: '10K+', label: 'Active Jobs' },
              { icon: Building2, value: '5K+', label: 'Companies' },
              { icon: Users, value: '50K+', label: 'Candidates' },
              { icon: Star, value: '4.9', label: 'User Rating' },
            ].map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex items-center justify-center gap-3">
                <Icon className="w-5 h-5 text-brand-500" />
                <div className="text-left">
                  <p className="font-display text-xl font-bold text-slate-900 dark:text-slate-100">{value}</p>
                  <p className="text-xs text-slate-500">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-20 bg-slate-50 dark:bg-slate-950">
        <div className="page-container">
          <div className="text-center mb-12">
            <h2 className="section-title mb-3">Browse by Category</h2>
            <p className="text-slate-500 max-w-lg mx-auto">Explore opportunities across every industry and specialty</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {FEATURED_CATEGORIES.map((cat) => (
              <button
                key={cat.label}
                onClick={() => navigate(`/jobs?category=${cat.label}`)}
                className="card-hover p-5 text-left group"
              >
                <div className="text-2xl mb-3">{cat.icon}</div>
                <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-1">{cat.label}</p>
                <p className="text-xs text-slate-500">{cat.count} jobs</p>
                <ChevronRight className="w-4 h-4 text-brand-500 mt-2 group-hover:translate-x-1 transition-transform" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-white dark:bg-slate-900">
        <div className="page-container">
          <div className="text-center mb-12">
            <h2 className="section-title mb-3">How TalentBridge Works</h2>
            <p className="text-slate-500 max-w-lg mx-auto">Get hired in 3 simple steps</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Create Your Profile', desc: 'Sign up and build a compelling profile that showcases your skills and experience.', color: 'from-brand-400 to-brand-600' },
              { step: '02', title: 'Discover Opportunities', desc: 'Browse thousands of jobs filtered by role, location, salary and experience level.', color: 'from-purple-400 to-purple-600' },
              { step: '03', title: 'Apply & Get Hired', desc: 'Submit applications with your resume, track status, and land your dream job.', color: 'from-emerald-400 to-emerald-600' },
            ].map((item) => (
              <div key={item.step} className="text-center">
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center mx-auto mb-5 shadow-lg`}>
                  <span className="font-display text-xl font-bold text-white">{item.step}</span>
                </div>
                <h3 className="font-display text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed max-w-xs mx-auto">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-slate-50 dark:bg-slate-950">
        <div className="page-container">
          <div className="text-center mb-12">
            <h2 className="section-title mb-3">Loved by professionals</h2>
            <p className="text-slate-500 text-sm">Showing reviews with rating above 2 (max rating is 5)</p>
          </div>
          <form onSubmit={handleFeedbackSubmit} className="card p-5 mb-8 grid md:grid-cols-6 gap-3">
            <input
              value={feedbackForm.name}
              onChange={(e) => setFeedbackForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Your name"
              className="input md:col-span-1"
              maxLength={60}
            />
            <input
              value={feedbackForm.role}
              onChange={(e) => setFeedbackForm((prev) => ({ ...prev, role: e.target.value }))}
              placeholder="Role (e.g. Frontend Developer)"
              className="input md:col-span-2"
              maxLength={120}
            />
            <select
              aria-label="Rating"
              value={feedbackForm.rating}
              onChange={(e) => setFeedbackForm((prev) => ({ ...prev, rating: Number(e.target.value) }))}
              className="input md:col-span-1"
            >
              {[1, 2, 3, 4, 5].map((value) => (
                <option key={value} value={value}>{value} / 5</option>
              ))}
            </select>
            <input
              value={feedbackForm.text}
              onChange={(e) => setFeedbackForm((prev) => ({ ...prev, text: e.target.value }))}
              placeholder="Share your feedback"
              className="input md:col-span-2"
              maxLength={280}
            />
            <button type="submit" className="btn-primary md:col-span-6 justify-center">
              Submit Feedback
            </button>
          </form>
          <div className="grid md:grid-cols-3 gap-6">
            {visibleReviews.map((review) => (
              <div key={review.id} className="card p-6">
                <div className="flex items-center gap-1 mb-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < review.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-600'}`}
                    />
                  ))}
                </div>
                <p className="text-slate-700 dark:text-slate-300 text-sm leading-relaxed mb-5">"{review.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white text-sm font-bold">
                    {review.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{review.name}</p>
                    <p className="text-xs text-slate-500">{review.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      {!isAuthenticated && (
        <section className="py-20 bg-gradient-to-r from-brand-600 to-brand-700">
          <div className="page-container text-center">
            <h2 className="font-display text-3xl lg:text-4xl font-bold text-white mb-4">
              Ready to find your next opportunity?
            </h2>
            <p className="text-brand-100 mb-8 max-w-lg mx-auto">
              Join thousands of professionals who found their dream job on TalentBridge.
            </p>
            <div className="flex items-center justify-center gap-3">
              <Link to="/register" className="btn-primary bg-white text-brand-700 hover:bg-brand-50 py-3 px-8 text-base">
                Get Started Free
              </Link>
              <Link to="/jobs" className="btn-ghost text-white hover:bg-brand-500 py-3 px-8 text-base border border-brand-400">
                Browse Jobs
              </Link>
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
