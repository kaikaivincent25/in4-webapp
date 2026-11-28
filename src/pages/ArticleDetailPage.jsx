import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowUpRight, BadgeCheck, Bookmark, CalendarDays, Eye, Heart, MessageCircle, MoreHorizontal, Share2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { articleAPI, communityAPI, engagementAPI, getApiError } from '../api/client'
import ArticleComments from '../components/ArticleComments'
import { useAuth } from '../context/auth-context'
import { ErrorState, LoadingState } from '../components/AsyncState'
import VerifiedBadge from '../components/VerifiedBadge'
import '../styles/community.css'
import '../styles/article-detail.css'

const formatDate = (value) => value ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recently'

export default function ArticleDetailPage() {
  const { slug } = useParams(); const navigate = useNavigate(); const { user } = useAuth(); const [article, setArticle] = useState(null); const [saved, setSaved] = useState(false); const [saving, setSaving] = useState(false); const [starting, setStarting] = useState(false); const [error, setError] = useState(''); const [shareMessage, setShareMessage] = useState('')
  useEffect(() => { articleAPI.get(slug).then((data) => { setArticle(data); if (user) { engagementAPI.recordRead(data.id).catch(() => {}); engagementAPI.isSaved(data.id).then((status) => setSaved(status.is_saved)).catch(() => {}) } }).catch((e) => setError(getApiError(e))) }, [slug, user])
  const toggleSave = async () => { if (!user) return navigate('/login'); setSaving(true); setError(''); try { if (saved) await engagementAPI.unsave(article.id); else await engagementAPI.save(article.id); setSaved(!saved) } catch (err) { setError(getApiError(err)) } finally { setSaving(false) } }
  const startConversation = async () => { if (!user) return navigate('/login'); setStarting(true); try { const conversation = await communityAPI.startConversation(article.id); navigate(`/messages?conversation=${conversation.id}`) } catch (err) { setError(getApiError(err)) } finally { setStarting(false) } }
  const startEditDraft = async () => {
    try {
      const data = await articleAPI.createEditDraft(article.id)
      navigate('/studio', { state: { openDraftId: data.draft.id } })
    } catch (err) { setError(getApiError(err)) }
  }
  const shareArticle = async () => { try { if (navigator.clipboard) await navigator.clipboard.writeText(window.location.href); else throw new Error('Clipboard unavailable'); setShareMessage('Link copied') } catch { setShareMessage('Copy unavailable — use your browser share menu') } window.setTimeout(() => setShareMessage(''), 2400) }
  if (error) return <section className="page-section"><ErrorState message={error} onRetry={() => { setError(''); articleAPI.get(slug).then(setArticle).catch((err) => setError(getApiError(err))) }} /></section>
  if (!article) return <section className="page-section"><LoadingState label="Opening this article" /></section>
  const paragraphs = article.body.split(/\n+/).filter(Boolean); const author = article.author || {}; const publishedDate = article.published_at || article.created_at
  return <article className="article-detail social-article page-section">
    <div className="social-post-shell">
      <div className="social-post-topbar"><Link to="/articles" className="social-back"><ArrowLeft size={16} /> Back to explore</Link><span className="social-brand">IN4 <span>•</span> COMMUNITY POST</span><span className="share-feedback" aria-live="polite">{shareMessage}</span><button type="button" className="social-icon-button" onClick={shareArticle} aria-label="Copy article link"><Share2 size={17} /></button><button type="button" className="social-icon-button" aria-label="More article options"><MoreHorizontal size={18} /></button></div>
      <header className="social-post-header">
        <div className="social-author-row"><div className="social-author-avatar">{author.profile_image ? <img src={author.profile_image} alt="" /> : article.author_name?.slice(0, 1).toUpperCase()}</div><div className="social-author-copy"><div className="social-author-name">{article.author_name}{article.author_verified && <BadgeCheck size={16} aria-label="Verified author" />}</div><div className="social-author-subline"><span>{article.author?.expert_profile?.profession || (article.author_verified ? 'Verified IN4 expert' : 'IN4 contributor')}</span><span>•</span><time dateTime={publishedDate}>{formatDate(publishedDate)}</time></div></div></div>
        <div className="social-post-tags"><span className="social-category">{article.category_name}</span>{article.author_verified && <VerifiedBadge label="Verified expert" />}<span className="social-post-status">Public post</span></div>
        <h1>{article.title}</h1><p className="social-summary">{article.summary}</p>
      </header>
      {article.featured_image && <figure className="social-post-media"><img src={article.featured_image} alt={article.title} /><figcaption>{article.category_name} · Shared with the IN4 community</figcaption></figure>}
      <div className="social-post-stats"><span><CalendarDays size={14} /> {formatDate(publishedDate)}</span><span><Eye size={14} /> {article.view_count || 0} views</span><span><Heart size={14} /> {article.save_count || 0} saves</span><span><span className="stat-divider" /> {article.reading_time} min read</span></div>
      <div className="social-post-body" aria-label="Article content">{paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
      <div className="social-post-actions"><button className={saved ? 'social-action active' : 'social-action'} onClick={toggleSave} disabled={saving}><Bookmark size={18} fill={saved ? 'currentColor' : 'none'} />{saving ? 'Saving…' : saved ? 'Saved' : 'Save'}</button>{user && article.author_verified && <button className="social-action" onClick={startConversation} disabled={starting}><MessageCircle size={18} />{starting ? 'Opening…' : 'Ask expert'}</button>}{article.is_author && <button className="social-action" onClick={startEditDraft}>Edit article</button>}<button className="social-action" onClick={shareArticle}><Share2 size={18} />Share</button><span className="social-action-spacer" /><Link to="/articles" className="social-next-link">More to explore <ArrowUpRight size={15} /></Link></div>
      {error && <p className="error-message social-error">{error}</p>}
      <ArticleComments articleId={article.id} />
    </div>
  </article>
}
