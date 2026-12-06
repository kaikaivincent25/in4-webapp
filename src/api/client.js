import axios from 'axios'

// In production on Vercel, use the same-origin /api proxy from vercel.json.
// Local development still defaults to the FastAPI server on port 8000.
const API_BASE_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8000' : '')
const ACCESS_KEY = 'in4_access_token'
const REFRESH_KEY = 'in4_refresh_token'

export const api = axios.create({ baseURL: `${API_BASE_URL}/api`, timeout: 60000 })

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(ACCESS_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use((response) => response, async (error) => {
  const original = error.config
  const refresh = sessionStorage.getItem(REFRESH_KEY)
  if (error.response?.status === 401 && refresh && original && !original._retry && !original.url?.includes('/auth/')) {
    original._retry = true
    try {
      const response = await axios.post(`${API_BASE_URL}/api/auth/token/refresh/`, { refresh })
      sessionStorage.setItem(ACCESS_KEY, response.data.access)
      original.headers.Authorization = `Bearer ${response.data.access}`
      return api(original)
    } catch {
      clearAuthTokens()
      window.dispatchEvent(new CustomEvent('in4:auth-expired'))
    }
  }
  if (typeof window !== 'undefined' && error.response?.status !== 401) {
    const data = error.response?.data || {}
    const detail = data.message || data.detail
    const message = typeof detail === 'string' && detail.trim() ? detail : `Request failed (${error.response?.status || 'network error'}). Please try again.`
    emitAlert(message)
  }
  return Promise.reject(error)
})

export const storeAuthTokens = (access, refresh) => { sessionStorage.setItem(ACCESS_KEY, access); sessionStorage.setItem(REFRESH_KEY, refresh) }
export const clearAuthTokens = () => { sessionStorage.removeItem(ACCESS_KEY); sessionStorage.removeItem(REFRESH_KEY) }
export const emitAlert = (message, type = 'error') => { window.dispatchEvent(new CustomEvent('in4:alert', { detail: { message, type } })) }
export const getApiError = (error) => {
  if (!error) return 'Something went wrong. Please try again.'
  if (!error.response) {
    if (error.code === 'ECONNABORTED' || error.message?.toLowerCase().includes('timeout')) return 'The request took too long. Please try again.'
    if (error.request) return 'We could not reach IN4. Check your connection and try again.'
    return error.message || 'Something went wrong. Please try again.'
  }
  const data = error.response.data || {}
  const detail = data.message || data.detail
  if (data.errors && typeof data.errors === 'object') {
    const messages = Object.entries(data.errors).flatMap(([field, values]) => (Array.isArray(values) ? values : [values]).map((value) => `${field === 'request' ? '' : `${field}: `}${value}`.trim()))
    if (messages.length) return messages.join(' ')
  }
  if (typeof detail === 'string' && detail.trim()) return detail
  if (detail && typeof detail === 'object') return Object.values(detail).flat().filter(Boolean).join(' ')
  if (error.response.status === 401) return 'Your session has expired. Please sign in again.'
  if (error.response.status === 403) return 'You do not have permission to perform this action.'
  if (error.response.status === 404) return 'The requested information could not be found.'
  return 'Something went wrong. Please try again.'
}

export const authAPI = {
  login: async (email, password) => (await api.post('/auth/login/', { email, password })).data,
  register: async ({ email, password, passwordConfirm, firstName, lastName }) => (await api.post('/auth/register/', { email, password, password_confirm: passwordConfirm, first_name: firstName, last_name: lastName })).data,
  profile: async () => (await api.get('/auth/profile/')).data,
  updateProfile: async ({ firstName, lastName }) => (await api.put('/auth/profile/', { first_name: firstName?.trim() || null, last_name: lastName?.trim() || null })).data,
  changePassword: async ({ oldPassword, newPassword, newPasswordConfirm }) => (await api.post('/auth/change-password/', { old_password: oldPassword, new_password: newPassword, new_password_confirm: newPasswordConfirm })).data,
  logout: async () => { try { await api.post('/auth/logout/') } finally { clearAuthTokens() } },
  forgotPassword: async (email) => (await api.post('/auth/forgot-password/', { email })).data,
  resetPassword: async ({ token, newPassword, newPasswordConfirm }) => (await api.post('/auth/reset-password/', { token, new_password: newPassword, new_password_confirm: newPasswordConfirm })).data,
  verifyEmail: async (token) => (await api.post('/auth/verify-email/', { token })).data,
  resendVerificationEmail: async () => (await api.post('/auth/verification-email/resend/')).data,
}
export const articleAPI = { list: async (params = {}) => (await api.get('/articles/', { params })).data, get: async (slug) => (await api.get(`/articles/${slug}/`)).data }
articleAPI.listDrafts = async (params = {}) => (await api.get('/articles/drafts/', { params })).data
articleAPI.listMyDraftArticles = async (params = {}) => (await api.get('/articles/me/drafts/', { params })).data
articleAPI.getDraft = async (draftId) => (await api.get(`/articles/drafts/${draftId}/`)).data
articleAPI.createDraft = async (draft) => (await api.post('/articles/drafts/', { title: draft.title || null, summary: draft.summary || null, body: draft.body || null, category_id: draft.category_id ? Number(draft.category_id) : null, featured_image: draft.featured_image || null })).data
articleAPI.saveDraft = async (draftId, draft) => (await api.post(`/articles/drafts/${draftId}/save/`, { title: draft.title || null, summary: draft.summary || null, body: draft.body || null, category_id: draft.category_id ? Number(draft.category_id) : null, featured_image: draft.featured_image || null })).data
articleAPI.deleteDraft = async (draftId) => (await api.delete(`/articles/drafts/${draftId}/`)).data
articleAPI.publishDraft = async (draftId) => (await api.post(`/articles/drafts/${draftId}/publish/`)).data
articleAPI.publishArticle = async (articleId) => (await api.post(`/articles/${articleId}/publish/`)).data
articleAPI.createEditDraft = async (articleId) => (await api.post(`/articles/${articleId}/edit-draft/`)).data
articleAPI.submitRevision = async (draftId, revision) => (await api.post(`/articles/drafts/${draftId}/submit-revision/`, { title: revision.title, summary: revision.summary, body: revision.body, category_id: Number(revision.category_id), featured_image: revision.featured_image || null, change_note: revision.change_note })).data
articleAPI.listMyRevisions = async (params = {}) => (await api.get('/articles/me/revisions/', { params })).data
articleAPI.reviewQueue = async () => (await api.get('/articles/revisions/review-queue/')).data
articleAPI.reviewRevision = async (revisionId, status, reviewerNote) => (await api.patch(`/articles/revisions/${revisionId}/review/`, { status, reviewer_note: reviewerNote || null })).data
articleAPI.assignRevision = async (revisionId) => (await api.patch(`/articles/revisions/${revisionId}/assign/`)).data
articleAPI.editorialSummary = async () => (await api.get('/articles/revisions/editorial-summary/')).data
articleAPI.deleteArticle = async (articleId) => (await api.delete(`/articles/${articleId}/`)).data
export const expertAPI = { list: async (params = {}) => (await api.get('/experts/', { params })).data, get: async (slug) => (await api.get(`/experts/${slug}/`)).data }
expertAPI.apply = async (payload) => (await api.post('/experts/apply/', { profession: payload.profession, license_number: payload.licenseNumber, license_issuer: payload.licenseIssuer, bio: payload.bio, expertise_areas: payload.expertiseAreas, organization: payload.organization, location: payload.location, languages: payload.languages, consultation_methods: payload.consultationMethods })).data
expertAPI.me = async () => (await api.get('/experts/me/')).data
expertAPI.updateMe = async (payload) => (await api.put('/experts/me/', { bio: payload.bio, expertise_areas: payload.expertiseAreas, organization: payload.organization, location: payload.location, languages: payload.languages, consultation_methods: payload.consultationMethods })).data
expertAPI.getPaymentConfig = async () => (await api.get('/experts/payments/config/')).data
expertAPI.getPaymentStatus = async () => (await api.get('/experts/me/verification-payment/')).data
expertAPI.uploadDocument = async (expertId, file) => { const form = new FormData(); form.append('file', file); return (await api.post(`/experts/${expertId}/documents/`, form)).data }
expertAPI.listDocuments = async (expertId) => (await api.get(`/experts/${expertId}/documents/`)).data
expertAPI.downloadDocument = async (expertId, documentId) => (await api.get(`/experts/${expertId}/documents/${documentId}/`, { responseType: 'blob' })).data
expertAPI.vouch = async (expertId, relationshipType, note) => (await api.post(`/experts/${expertId}/vouches/`, { relationship_type: relationshipType, note: note || null })).data
expertAPI.verify = async (expertId, payload) => (await api.patch(`/experts/${expertId}/verify/`, payload)).data
expertAPI.startPayment = async (expertId, phoneNumber) => (await api.post(`/experts/${expertId}/payments/`, { phone_number: phoneNumber })).data
expertAPI.listStaffApplications = async () => (await api.get('/experts/staff/applications/')).data
expertAPI.publicAvailability = async (slug) => (await api.get(`/experts/${slug}/availability/`)).data
expertAPI.myAvailability = async () => (await api.get('/experts/me/availability/')).data
expertAPI.addAvailability = async (payload) => (await api.post('/experts/me/availability/', payload)).data
expertAPI.deleteAvailability = async (availabilityId) => (await api.delete(`/experts/me/availability/${availabilityId}/`)).data
expertAPI.createConsultation = async (payload) => (await api.post('/experts/consultations/', payload)).data
expertAPI.myConsultations = async () => (await api.get('/experts/consultations/me/')).data
expertAPI.updateConsultation = async (requestId, action, expertNote) => (await api.patch(`/experts/consultations/${requestId}/${action}/`, null, { params: { expert_note: expertNote || undefined } })).data
export const categoryAPI = { list: async () => (await api.get('/categories/')).data, get: async (slug) => (await api.get(`/categories/${slug}/`)).data }
export const communityAPI = { listExpertComments: async (slug, params = {}) => (await api.get(`/community/experts/${slug}/comments/`, { params })).data, expertCommentEligibility: async (slug) => (await api.get(`/community/experts/${slug}/comments/eligibility/`)).data, addExpertComment: async (slug, content) => (await api.post(`/community/experts/${slug}/comments/`, { content })).data, deleteExpertComment: async (commentId) => (await api.delete(`/community/expert-comments/${commentId}/`)).data, listArticleComments: async (articleId) => (await api.get(`/community/articles/${articleId}/comments/`)).data, addArticleComment: async (articleId, content) => (await api.post(`/community/articles/${articleId}/comments/`, { content })).data, deleteArticleComment: async (commentId) => (await api.delete(`/community/comments/${commentId}/`)).data, listConversations: async () => (await api.get('/community/conversations/')).data, unreadSummary: async () => (await api.get('/community/conversations/unread-summary/')).data, startConversation: async (articleId) => (await api.post('/community/conversations/', { article_id: articleId })).data, getMessages: async (conversationId) => (await api.get(`/community/conversations/${conversationId}/messages/`)).data, sendMessage: async (conversationId, content) => (await api.post(`/community/conversations/${conversationId}/messages/`, { content })).data }
export const engagementAPI = { save: async (articleId) => (await api.post('/engagements/saved/save/', { article_id: articleId })).data, unsave: async (articleId) => (await api.post('/engagements/saved/unsave/', { article_id: articleId })).data, saved: async () => (await api.get('/engagements/saved/')).data, savedCount: async () => (await api.get('/engagements/saved/count/')).data, isSaved: async (articleId) => (await api.get('/engagements/saved/check/', { params: { article_id: articleId } })).data, history: async () => (await api.get('/engagements/history/')).data, recordRead: async (articleId) => (await api.post('/engagements/history/record/', { article_id: articleId })).data, stats: async (params = {}) => (await api.get('/engagements/stats/', { params })).data, articleStats: async (articleId) => (await api.get(`/engagements/stats/${articleId}/`)).data, recommendations: async () => (await api.get('/engagements/recommendations/')).data, topicPreferences: async () => (await api.get('/engagements/preferences/topics/')).data, updateTopicPreferences: async (categorySlugs) => (await api.put('/engagements/preferences/topics/', { category_slugs: categorySlugs })).data }
engagementAPI.collections = async () => (await api.get('/engagements/collections/')).data
engagementAPI.createCollection = async (name, description) => (await api.post('/engagements/collections/', { name, description: description || null })).data
engagementAPI.deleteCollection = async (collectionId) => (await api.delete(`/engagements/collections/${collectionId}/`)).data
engagementAPI.collectionArticles = async (collectionId) => (await api.get(`/engagements/collections/${collectionId}/articles/`)).data
engagementAPI.addCollectionArticle = async (collectionId, articleId) => (await api.post(`/engagements/collections/${collectionId}/articles/`, { article_id: articleId })).data
engagementAPI.removeCollectionArticle = async (collectionId, articleId) => (await api.delete(`/engagements/collections/${collectionId}/articles/${articleId}/`)).data
engagementAPI.getProgress = async (articleId) => (await api.get(`/engagements/progress/${articleId}/`)).data
engagementAPI.updateProgress = async (articleId, progressPercent) => (await api.put('/engagements/progress/', { article_id: articleId, progress_percent: progressPercent })).data

export const mediaAPI = {
  uploadProfileImage: async (file) => { const form = new FormData(); form.append('file', file, file.name); return (await api.post('/media/profile-image/', form)).data },
  removeProfileImage: async () => (await api.delete('/media/profile-image/')).data,
  uploadArticleImage: async (file) => { const form = new FormData(); form.append('file', file); return (await api.post('/media/article-image/', form)).data },
}

export default api
