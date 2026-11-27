import { useEffect, useState } from 'react'
import { articleAPI, getApiError } from '../api/client'
import ArticleCard from '../components/ArticleCard'
import { ErrorState, LoadingState } from '../components/AsyncState'

export default function ArticlesPage() {
  const [articles, setArticles] = useState([]); const [search, setSearch] = useState(''); const [error, setError] = useState(''); const [loading, setLoading] = useState(true)
  const load = () => { setLoading(true); setError(''); articleAPI.list({ search: search || undefined, page: 1 }).then((data) => setArticles(data.results || [])).catch((err) => setError(getApiError(err))).finally(() => setLoading(false)) }
  useEffect(() => { articleAPI.list({ page: 1 }).then((data) => setArticles(data.results || [])).catch((err) => setError(getApiError(err))).finally(() => setLoading(false)) }, [])
  return <section className="page-section directory-page"><div className="page-intro"><span className="eyebrow">Learn from reliable sources</span><h1>Explore articles</h1><p>Search practical guidance across the topics that matter to you.</p></div><form className="search-bar" onSubmit={(event) => { event.preventDefault(); load() }}><input aria-label="Search articles" maxLength={120} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search articles"/><button className="button">Search</button></form>{loading ? <LoadingState label="Finding the right articles" /> : error ? <ErrorState message={error} onRetry={load} /> : <><div className="card-grid">{articles.map((article) => <ArticleCard key={article.id} article={article} />)}</div>{!articles.length && <p className="empty-state">No published articles found.</p>}</>}</section>
}
