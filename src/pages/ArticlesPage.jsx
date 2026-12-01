import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { articleAPI, categoryAPI, getApiError } from '../api/client'
import ArticleCard from '../components/ArticleCard'
import { ErrorState, LoadingState } from '../components/AsyncState'

export default function ArticlesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [articles, setArticles] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [count, setCount] = useState(0)

  const category = searchParams.get('category') || ''
  const profession = searchParams.get('profession') || ''
  const orderBy = searchParams.get('sort') || '-published_at'
  const page = Math.max(1, Number(searchParams.get('page') || 1))

  const updateParam = (name, value) => {
    const next = new URLSearchParams(searchParams)
    if (value) next.set(name, value)
    else next.delete(name)
    if (name !== 'page') next.delete('page')
    setSearchParams(next)
  }

  const load = useCallback(() => {
    setLoading(true)
    setError('')
    articleAPI.list({
      search: searchParams.get('search') || undefined,
      category: category || undefined,
      profession: profession || undefined,
      order_by: orderBy,
      page,
    }).then((data) => {
      setArticles(data.results || [])
      setCount(data.count || 0)
    }).catch((err) => setError(getApiError(err))).finally(() => setLoading(false))
  }, [category, profession, orderBy, page, searchParams])

  useEffect(() => {
    categoryAPI.list().then(setCategories).catch((err) => setError(getApiError(err)))
  }, [])

  useEffect(() => {
    let active = true
    articleAPI.list({
      search: searchParams.get('search') || undefined,
      category: category || undefined,
      profession: profession || undefined,
      order_by: orderBy,
      page,
    }).then((data) => {
      if (!active) return
      setArticles(data.results || [])
      setCount(data.count || 0)
    }).catch((err) => {
      if (active) setError(getApiError(err))
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [category, profession, orderBy, page, searchParams])

  const submitSearch = (event) => {
    event.preventDefault()
    updateParam('search', search.trim())
  }

  const resetFilters = () => {
    setSearch('')
    setSearchParams({})
  }

  const totalPages = Math.max(1, Math.ceil(count / 20))

  return <section className="page-section directory-page">
    <div className="page-intro"><span className="eyebrow">Learn from reliable sources</span><h1>Explore articles</h1><p>Search practical guidance across the topics that matter to you.</p></div>
    <form className="directory-search" onSubmit={submitSearch}>
      <div className="search-bar"><input aria-label="Search articles" maxLength={120} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search articles"/><button className="button">Search</button></div>
      <div className="directory-controls">
        <label><span>Category</span><select value={category} onChange={(event) => updateParam('category', event.target.value)}><option value="">All categories</option>{categories.map((item) => <option key={item.id} value={item.slug}>{item.name}</option>)}</select></label>
        <label><span>Professional field</span><select value={profession} onChange={(event) => updateParam('profession', event.target.value)}><option value="">All fields</option><option value="doctor">Doctor</option><option value="nurse">Nurse</option><option value="lawyer">Lawyer</option><option value="financial_advisor">Financial advisor</option><option value="other">Other</option></select></label>
        <label><span>Sort by</span><select value={orderBy} onChange={(event) => updateParam('sort', event.target.value)}><option value="-published_at">Newest</option><option value="-view_count">Most viewed</option><option value="-save_count">Most saved</option><option value="reading_time">Shortest read</option><option value="-reading_time">Longest read</option></select></label>
      </div>
    </form>
    <div className="directory-results-heading"><strong>{count} {count === 1 ? 'article' : 'articles'} found</strong>{(searchParams.toString()) && <button type="button" className="directory-reset" onClick={resetFilters}>Clear filters</button>}</div>
    {loading ? <LoadingState label="Finding the right articles" /> : error ? <ErrorState message={error} onRetry={load} /> : <>
      <div className="card-grid">{articles.map((article) => <ArticleCard key={article.id} article={article} />)}</div>
      {!articles.length && <div className="empty-state"><strong>No published articles found.</strong><p>Try clearing a filter or using a broader search.</p><button type="button" className="button button-light" onClick={resetFilters}>Clear filters</button></div>}
      {count > 20 && <nav className="directory-pagination" aria-label="Article pages"><button type="button" className="button button-light" disabled={page <= 1} onClick={() => updateParam('page', String(page - 1))}>Previous</button><span>Page {page} of {totalPages}</span><button type="button" className="button button-light" disabled={page >= totalPages} onClick={() => updateParam('page', String(page + 1))}>Next</button></nav>}
    </>}
  </section>
}
