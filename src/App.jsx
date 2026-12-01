import { lazy, Suspense } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Layout from './components/Layout'
import './App.css'
import './styles/ui-refinements.css'
import ErrorBoundary from './components/ErrorBoundary'

const HomePage = lazy(() => import('./pages/HomePage'))
const ArticlesPage = lazy(() => import('./pages/ArticlesPage'))
const ArticleDetailPage = lazy(() => import('./pages/ArticleDetailPage'))
const ExpertsPage = lazy(() => import('./pages/ExpertsPage'))
const ExpertProfilePage = lazy(() => import('./pages/ExpertProfilePage'))
const LoginPage = lazy(() => import('./pages/LoginPage'))
const RegisterPage = lazy(() => import('./pages/RegisterPage'))
const DashboardPage = lazy(() => import('./pages/DashboardPage'))
const ConversationsPage = lazy(() => import('./pages/ConversationsPage'))
const ExpertApplicationPage = lazy(() => import('./pages/ExpertApplicationPage'))
const ExpertStudioPage = lazy(() => import('./pages/ExpertStudioPage'))
const StaffReviewPage = lazy(() => import('./pages/StaffReviewPage'))
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage'))
const VerifyEmailPage = lazy(() => import('./pages/VerifyEmailPage'))

function RouteFallback() {
  return <div className="route-fallback" role="status" aria-live="polite"><span className="loading-orbit" aria-hidden="true"><span /></span><span>Loading your space...</span></div>
}

function NotFoundPage() {
  return <section className="page-section"><span className="eyebrow">Page not found</span><h1>This page isn't available</h1><p>The address may be incorrect or the page may have moved.</p><Link to="/" className="button">Go to Discover</Link></section>
}

function App() {
  return <ErrorBoundary><BrowserRouter><AuthProvider><Suspense fallback={<RouteFallback />}><Routes><Route element={<Layout />}><Route path="/" element={<HomePage />} /><Route path="/articles" element={<ArticlesPage />} /><Route path="/articles/:slug" element={<ArticleDetailPage />} /><Route path="/experts" element={<ExpertsPage />} /><Route path="/experts/:slug" element={<ExpertProfilePage />} /><Route path="/login" element={<LoginPage />} /><Route path="/register" element={<RegisterPage />} /><Route path="/forgot-password" element={<ForgotPasswordPage />} /><Route path="/reset-password" element={<ResetPasswordPage />} /><Route path="/verify-email" element={<VerifyEmailPage />} /><Route path="/dashboard" element={<DashboardPage />} /><Route path="/messages" element={<ConversationsPage />} /><Route path="/apply-expert" element={<ExpertApplicationPage />} /><Route path="/studio" element={<ExpertStudioPage />} /><Route path="/staff/reviews" element={<StaffReviewPage />} /><Route path="*" element={<NotFoundPage />} /></Route></Routes></Suspense></AuthProvider></BrowserRouter></ErrorBoundary>
}

export default App
