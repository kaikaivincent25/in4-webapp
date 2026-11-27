import { useEffect, useState } from 'react'
import { expertAPI, getApiError } from '../api/client'
import ExpertCard from '../components/ExpertCard'
import { ErrorState, LoadingState } from '../components/AsyncState'

export default function ExpertsPage() {
  const [experts, setExperts] = useState([]); const [search, setSearch] = useState(''); const [error, setError] = useState(''); const [loading, setLoading] = useState(true)
  const load = () => { setLoading(true); setError(''); expertAPI.list({ search: search || undefined, page: 1 }).then((data) => setExperts(data.results || [])).catch((err) => setError(getApiError(err))).finally(() => setLoading(false)) }
  useEffect(() => { expertAPI.list({ page: 1 }).then((data) => setExperts(data.results || [])).catch((err) => setError(getApiError(err))).finally(() => setLoading(false)) }, [])
  return <section className="page-section directory-page"><div className="page-intro"><span className="eyebrow">Trusted professionals</span><h1>Find an expert</h1><p>Discover verified professionals who can help you understand your next decision.</p></div><form className="search-bar" onSubmit={(event) => { event.preventDefault(); load() }}><input aria-label="Search experts" maxLength={120} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name, profession, or expertise"/><button className="button">Search</button></form>{loading ? <LoadingState label="Finding verified experts" /> : error ? <ErrorState message={error} onRetry={load} /> : <><div className="card-grid">{experts.map((expert) => <ExpertCard key={expert.id} expert={expert} />)}</div>{!experts.length && <p className="empty-state">No verified experts found.</p>}</>}</section>
}
