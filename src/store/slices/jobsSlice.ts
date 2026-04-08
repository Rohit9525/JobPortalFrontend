import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { jobsApi, JobResponse, PageResponse, JobSearchParams } from '../../core/api/services'
import toast from 'react-hot-toast'

interface JobsState {
  jobs: JobResponse[]
  currentJob: JobResponse | null
  myJobs: JobResponse[]
  categories: string[]
  totalPages: number
  totalElements: number
  currentPage: number
  loading: boolean
  myJobsLoading: boolean
  error: string | null
}

const initialState: JobsState = {
  jobs: [],
  currentJob: null,
  myJobs: [],
  categories: [],
  totalPages: 0,
  totalElements: 0,
  currentPage: 0,
  loading: false,
  myJobsLoading: false,
  error: null,
}

export const searchJobsThunk = createAsyncThunk(
  'jobs/search',
  async (params: JobSearchParams, { rejectWithValue }) => {
    try {
      const res = await jobsApi.search(params)
      return res.data
    } catch {
      return rejectWithValue('Failed to load jobs')
    }
  },
)

export const getJobByIdThunk = createAsyncThunk(
  'jobs/getById',
  async (id: number, { rejectWithValue }) => {
    try {
      const res = await jobsApi.getById(id)
      return res.data
    } catch {
      return rejectWithValue('Job not found')
    }
  },
)

export const getMyJobsThunk = createAsyncThunk(
  'jobs/getMyJobs',
  async ({ page = 0, size = 10 }: { page?: number; size?: number }, { rejectWithValue }) => {
    try {
      const res = await jobsApi.getMyJobs(page, size)
      return res.data
    } catch {
      return rejectWithValue('Failed to load your jobs')
    }
  },
)

export const createJobThunk = createAsyncThunk(
  'jobs/create',
  async (data: Parameters<typeof jobsApi.create>[0], { rejectWithValue }) => {
    try {
      const res = await jobsApi.create(data)
      toast.success('Job posted successfully!')
      return res.data
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to create job'
      toast.error(msg)
      return rejectWithValue(msg)
    }
  },
)

export const updateJobThunk = createAsyncThunk(
  'jobs/update',
  async ({ id, data }: { id: number; data: Partial<Parameters<typeof jobsApi.create>[0]> }, { rejectWithValue }) => {
    try {
      const res = await jobsApi.update(id, data)
      toast.success('Job updated successfully!')
      return res.data
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Failed to update job'
      toast.error(msg)
      return rejectWithValue(msg)
    }
  },
)

export const deleteJobThunk = createAsyncThunk(
  'jobs/delete',
  async (id: number, { rejectWithValue }) => {
    try {
      await jobsApi.delete(id)
      toast.success('Job deleted.')
      return id
    } catch {
      toast.error('Failed to delete job')
      return rejectWithValue('Failed to delete job')
    }
  },
)

export const getCategoriesThunk = createAsyncThunk('jobs/categories', async () => {
  const res = await jobsApi.getCategories()
  return res.data
})

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    clearCurrentJob(state) { state.currentJob = null },
  },
  extraReducers: (builder) => {
    builder
      .addCase(searchJobsThunk.pending, (state) => { state.loading = true })
      .addCase(searchJobsThunk.fulfilled, (state, { payload }: { payload: PageResponse<JobResponse> }) => {
        state.loading = false
        state.jobs = payload.content
        state.totalPages = payload.totalPages
        state.totalElements = payload.totalElements
        state.currentPage = payload.number
      })
      .addCase(searchJobsThunk.rejected, (state) => { state.loading = false })

      .addCase(getJobByIdThunk.pending, (state) => { state.loading = true; state.currentJob = null })
      .addCase(getJobByIdThunk.fulfilled, (state, { payload }) => { state.loading = false; state.currentJob = payload })
      .addCase(getJobByIdThunk.rejected, (state) => { state.loading = false })

      .addCase(getMyJobsThunk.pending, (state) => { state.myJobsLoading = true })
      .addCase(getMyJobsThunk.fulfilled, (state, { payload }: { payload: PageResponse<JobResponse> }) => {
        state.myJobsLoading = false
        state.myJobs = payload.content
      })
      .addCase(getMyJobsThunk.rejected, (state) => { state.myJobsLoading = false })

      .addCase(createJobThunk.fulfilled, (state, { payload }) => {
        state.myJobs = [payload, ...state.myJobs]
      })

      .addCase(updateJobThunk.fulfilled, (state, { payload }) => {
        state.myJobs = state.myJobs.map((j) => (j.id === payload.id ? payload : j))
        if (state.currentJob?.id === payload.id) state.currentJob = payload
      })

      .addCase(deleteJobThunk.fulfilled, (state, { payload }) => {
        state.myJobs = state.myJobs.filter((j) => j.id !== payload)
      })

      .addCase(getCategoriesThunk.fulfilled, (state, { payload }) => {
        state.categories = payload
      })
  },
})

export const { clearCurrentJob } = jobsSlice.actions
export default jobsSlice.reducer
