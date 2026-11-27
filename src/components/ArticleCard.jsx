import { useState } from 'react'
import { Link } from 'react-router-dom'
import { engagementAPI, getApiError } from '../api/client'
import { useAuth } from '../context/auth-context'
import VerifiedBadge from './VerifiedBadge'

export default function ArticleCard({ article, initiallySaved = false }) {
  const { user } = useAuth(); const [saved, setSaved] = useState(initiallySaved); const [saving, setSaving] = useState(false); const [error, setError] = useState('')
  const toggleSave = async () => { if (!user) return; setSaving(true); setError(''); try { if (saved) await engagementAPI.unsave(article.id); else await engagementAPI.save(article.id); setSaved(!saved) } catch (err) { setError(getApiError(err)) } finally { setSaving(false) } }
  return <article className="card article-card"><div className="card-meta"><span>{article.category_name}</span><span>{article.reading_time} min read</span></div><h3><Link to={`/articles/${article.slug}`}>{article.title}</Link></h3><p>{article.summary}</p><div className="card-footer"><span>By {article.author_name}</span>{article.author_verified && <VerifiedBadge />}</div>{user && <><button className="save-button" onClick={toggleSave} disabled={saving}>{saving ? 'Saving…' : saved ? 'Saved ✓' : 'Save article'}</button>{error && <p className="error-message" role="alert">{error}</p>}</>}</article>
}
