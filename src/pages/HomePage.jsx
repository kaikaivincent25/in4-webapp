import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { ArrowUpRight, Compass, Sparkles } from 'lucide-react'
import { articleAPI, engagementAPI, expertAPI, getApiError } from '../api/client'
import { useAuth } from '../context/auth-context'
import ArticleCard from '../components/ArticleCard'
import ExpertCard from '../components/ExpertCard'
import { ErrorState, LoadingState } from '../components/AsyncState'

export default function HomePage() {
  const { user } = useAuth()
  const [articles, setArticles] = useState([])
  const [experts, setExperts] = useState([])
  const [recommendations, setRecommendations] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const load = () => {
    setLoading(true)
    setError('')
    const recommendationRequest = user ? engagementAPI.recommendations() : articleAPI.list({ page: 1, order_by: '-save_count' })
    Promise.all([recommendationRequest, expertAPI.list({ page: 1 })])
      .then(([recommendationData, expertData]) => {
        if (user) {
          setRecommendations(recommendationData)
          setArticles(recommendationData.results || [])
        } else {
          setRecommendations(null)
          setArticles(recommendationData.results?.slice(0, 3) || [])
        }
        setExperts(expertData.results?.slice(0, 2) || [])
      })
      .catch((err) => setError(getApiError(err)))
      .finally(() => setLoading(false))
  }
  useEffect(() => {
    let active = true
    const recommendationRequest = user ? engagementAPI.recommendations() : articleAPI.list({ page: 1, order_by: '-save_count' })
    Promise.all([recommendationRequest, expertAPI.list({ page: 1 })])
      .then(([recommendationData, expertData]) => {
        if (!active) return
        if (user) {
          setRecommendations(recommendationData)
          setArticles(recommendationData.results || [])
        } else {
          setRecommendations(null)
          setArticles(recommendationData.results?.slice(0, 3) || [])
        }
        setExperts(expertData.results?.slice(0, 2) || [])
      })
      .catch((err) => {
        if (active) setError(getApiError(err))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [user])
  return <><section className="hero-section premium-hero"><div className="hero-copy"><div className="hero-kicker"><span className="hero-kicker-mark"><Sparkles size={13} /></span><span>A clearer way to begin</span><span className="hero-kicker-line" /></div><h1>Clear answers for the decisions that matter.</h1><p>Find useful articles, practical context, and verified professionals—all in one place.</p><div className="hero-actions"><Link to="/articles" className="button">Explore articles <ArrowUpRight size={17} /></Link><Link to="/experts" className="button button-light">Find an expert</Link></div><div className="hero-proof"><span><Compass size={15} /> Curated for clarity</span><span>•</span><span>Professional guidance when you need it</span></div></div><div className="hero-panel"><span className="hero-panel-label">Your IN4 starting point</span><strong>Learn at your own pace.</strong><span>Save useful ideas, follow topics of interest, and speak with an expert when you need further guidance.</span><div className="hero-panel-stat"><span>01</span><span>Find your next useful idea</span></div><div className="hero-glow" aria-hidden="true" /></div></section><section className="section"><div className="section-heading"><div><span className="eyebrow">{recommendations?.reason || 'Worth reading'}</span><h2>{recommendations?.headline || 'Popular articles'}</h2></div><Link to="/articles" className="text-link">Browse articles →</Link></div>{loading ? <LoadingState label="Preparing your reading list" /> : error ? <ErrorState message={error} onRetry={load} /> : <><div className="card-grid">{articles.map((article) => <ArticleCard key={article.id} article={article} />)}</div>{!articles.length && <p className="empty-state">No published articles are available yet.</p>}</>}</section><section className="section section-tinted"><div className="section-heading"><div><span className="eyebrow">Professional help</span><h2>Verified experts</h2></div><Link to="/experts" className="text-link">View all experts →</Link></div><div className="card-grid">{experts.map((expert) => <ExpertCard key={expert.id} expert={expert} />)}</div>{!loading && !error && !experts.length && <p className="empty-state">Verified experts will appear here soon.</p>}</section></>
}
