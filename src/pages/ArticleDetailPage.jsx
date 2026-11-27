import { useEffect, useState } from 'react'
import { ArrowLeft, Bookmark, Clock3, MessageCircle, Share2, Sparkles } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { articleAPI, communityAPI, engagementAPI, getApiError } from '../api/client'
import ArticleComments from '../components/ArticleComments'
import { useAuth } from '../context/auth-context'
import { ErrorState, LoadingState } from '../components/AsyncState'
import VerifiedBadge from '../components/VerifiedBadge'
import '../styles/community.css'

export default function ArticleDetailPage() {
  const { slug } = useParams(); const navigate = useNavigate(); const { user } = useAuth(); const [article, setArticle] = useState(null); const [saved, setSaved] = useState(false); const [saving, setSaving] = useState(false); const [starting, setStarting] = useState(false); const [error, setError] = useState(''); const [shareMessage, setShareMessage] = useState('')
  useEffect(() => { articleAPI.get(slug).then((data) => { setArticle(data); if (user) { engagementAPI.recordRead(data.id).catch(() => {}); engagementAPI.isSaved(data.id).then((status) => setSaved(status.is_saved)).catch(() => {}) } }).catch((e) => setError(getApiError(e))) }, [slug, user])
  const toggleSave = async () => { if (!user) return navigate('/login'); setSaving(true); setError(''); try { if (saved) await engagementAPI.unsave(article.id); else await engagementAPI.save(article.id); setSaved(!saved) } catch (err) { setError(getApiError(err)) } finally { setSaving(false) } }
  const startConversation = async () => { if (!user) return navigate('/login'); setStarting(true); try { const conversation = await communityAPI.startConversation(article.id); navigate(`/messages?conversation=${conversation.id}`) } catch (err) { setError(getApiError(err)) } finally { setStarting(false) } }
  const shareArticle = async () => { try { if (navigator.clipboard) await navigator.clipboard.writeText(window.location.href); else throw new Error('Clipboard unavailable'); setShareMessage('Link copied') } catch { setShareMessage('Copy unavailable — use your browser share menu') } window.setTimeout(() => setShareMessage(''), 2400) }
  if (error) return <section className="page-section"><ErrorState message={error} onRetry={() => { setError(''); articleAPI.get(slug).then(setArticle).catch((err) => setError(getApiError(err))) }} /></section>
  if (!article) return <section className="page-section"><LoadingState label="Opening this article" /></section>
  const paragraphs = article.body.split(/\n+/).filter(Boolean)
  return <article className="article-detail article-story page-section">
    <div className="story-topbar"><Link to="/articles" className="story-back"><ArrowLeft size={16} /> Back to explore</Link><span className="story-brand"><Sparkles size={14} /> IN4 editorial</span><span className="share-feedback" aria-live="polite">{shareMessage}</span><button type="button" className="story-share" onClick={shareArticle} aria-label="Copy article link"><Share2 size={17} /></button></div>
    <header className="story-hero"><div className="story-kicker"><span>{article.category_name}</span><span className="story-dot" /><span><Clock3 size={14} /> {article.reading_time} min</span></div><h1>{article.title}</h1><p className="lead">{article.summary}</p><div className="story-author"><span className="story-avatar">{article.author_name?.slice(0, 1).toUpperCase()}</span><span><strong>{article.author_name}</strong>{article.author_verified ? <VerifiedBadge label="Verified expert" /> : <small>IN4 contributor</small>}</span></div></header>
    <div className="story-progress" aria-hidden="true"><span /></div>
    <div className="story-layout"><aside className="story-rail"><span>READ</span><div className="story-rail-line" /><span>{article.reading_time} MIN</span></aside><div className="article-body article-reading-content">{paragraphs.map((paragraph, index) => <section className={`story-beat${index === 0 ? ' story-beat-intro' : ''}`} key={index}><span className="story-beat-number">{String(index + 1).padStart(2, '0')}</span><p>{paragraph}</p></section>)}</div></div>
    <div className="story-actions"><button className={saved ? 'story-action active' : 'story-action'} onClick={toggleSave} disabled={saving}><Bookmark size={17} fill={saved ? 'currentColor' : 'none'} />{saving ? 'Saving…' : saved ? 'Saved' : 'Save'}</button>{user && article.author_verified && <button className="story-action" onClick={startConversation} disabled={starting}><MessageCircle size={17} />{starting ? 'Opening…' : 'Ask expert'}</button>}<button className="story-action story-action-share" onClick={shareArticle}><Share2 size={17} />Share</button></div>
    <ArticleComments articleId={article.id} />
  </article>
}
