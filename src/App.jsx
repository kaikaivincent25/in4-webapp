import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import ArticlesPage from './pages/ArticlesPage'
import ArticleDetailPage from './pages/ArticleDetailPage'
import ExpertsPage from './pages/ExpertsPage'
import ExpertProfilePage from './pages/ExpertProfilePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import ConversationsPage from './pages/ConversationsPage'
import ExpertApplicationPage from './pages/ExpertApplicationPage'
import ExpertStudioPage from './pages/ExpertStudioPage'
import StaffReviewPage from './pages/StaffReviewPage'
import './App.css'
import ErrorBoundary from './components/ErrorBoundary'

function App() {
  return <ErrorBoundary><BrowserRouter><AuthProvider><Routes><Route element={<Layout />}><Route path="/" element={<HomePage />} /><Route path="/articles" element={<ArticlesPage />} /><Route path="/articles/:slug" element={<ArticleDetailPage />} /><Route path="/experts" element={<ExpertsPage />} /><Route path="/experts/:slug" element={<ExpertProfilePage />} /><Route path="/login" element={<LoginPage />} /><Route path="/register" element={<RegisterPage />} /><Route path="/dashboard" element={<DashboardPage />} /><Route path="/messages" element={<ConversationsPage />} /><Route path="/apply-expert" element={<ExpertApplicationPage />} /><Route path="/studio" element={<ExpertStudioPage />} /><Route path="/staff/reviews" element={<StaffReviewPage />} /><Route path="*" element={<Navigate to="/" replace />} /></Route></Routes></AuthProvider></BrowserRouter></ErrorBoundary>
}

export default App
