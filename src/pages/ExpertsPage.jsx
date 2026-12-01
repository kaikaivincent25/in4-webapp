import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { expertAPI, getApiError } from '../api/client'
import ExpertCard from '../components/ExpertCard'
import { ErrorState, LoadingState } from '../components/AsyncState'

export default function ExpertsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [experts, setExperts] = useState([])
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [count, setCount] = useState(0)
  const profession = searchParams.get('profession') || ''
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
    expertAPI.list({
      search: searchParams.get('search') || undefined,
      profession: profession || undefined,
      page,
    }).then((data) => {
      setExperts(data.results || [])
      setCount(data.count || 0)
    }).catch((err) => setError(getApiError(err))).finally(() => setLoading(false))
  }, [profession, page, searchParams])

  useEffect(() => {
    let active = true
    expertAPI.list({
      search: searchParams.get('search') || undefined,
      profession: profession || undefined,
      page,
    }).then((data) => {
      if (!active) return
      setExperts(data.results || [])
      setCount(data.count || 0)
    }).catch((err) => {
      if (active) setError(getApiError(err))
    }).finally(() => {
      if (active) setLoading(false)
    })
    return () => { active = false }
  }, [profession, page, searchParams])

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
    <div className="page-intro"><span className="eyebrow">Trusted professionals</span><h1>Find an expert</h1><p>Discover verified professionals who can help you understand your next decision.</p></div>
    <form className="directory-search" onSubmit={submitSearch}>
      <div className="search-bar"><input aria-label="Search experts" maxLength={120} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name, profession, or expertise"/><button className="button">Search</button></div>
      <div className="directory-controls"><label><span>Professional field</span><select value={profession} onChange={(event) => updateParam('profession', event.target.value)}><option value="">All fields</option><option value="doctor">Doctor</option><option value="nurse">Nurse</option><option value="lawyer">Lawyer</option><option value="financial_advisor">Financial advisor</option><option value="other">Other</option></select></label></div>
    </form>
    <div className="directory-results-heading"><strong>{count} {count === 1 ? 'expert' : 'experts'} found</strong>{searchParams.toString() && <button type="button" className="directory-reset" onClick={resetFilters}>Clear filters</button>}</div>
    {loading ? <LoadingState label="Finding verified experts" /> : error ? <ErrorState message={error} onRetry={load} /> : <>
      <div className="card-grid">{experts.map((expert) => <ExpertCard key={expert.id} expert={expert} />)}</div>
      {!experts.length && <div className="empty-state"><strong>No verified experts found.</strong><p>Try clearing a filter or using a broader search.</p><button type="button" className="button button-light" onClick={resetFilters}>Clear filters</button></div>}
      {count > 20 && <nav className="directory-pagination" aria-label="Expert pages"><button type="button" className="button button-light" disabled={page <= 1} onClick={() => updateParam('page', String(page - 1))}>Previous</button><span>Page {page} of {totalPages}</span><button type="button" className="button button-light" disabled={page >= totalPages} onClick={() => updateParam('page', String(page + 1))}>Next</button></nav>}
    </>}
  </section>
}
