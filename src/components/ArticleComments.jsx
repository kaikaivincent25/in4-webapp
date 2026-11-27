import { useEffect, useState } from 'react'
import { communityAPI, getApiError } from '../api/client'
import { useAuth } from '../context/auth-context'
import '../styles/community.css'

export default function ArticleComments({ articleId }) {
  const { user } = useAuth(); const [comments, setComments] = useState([]); const [content, setContent] = useState(''); const [error, setError] = useState(''); const [sending, setSending] = useState(false)
  const load = () => communityAPI.listArticleComments(articleId).then((data) => setComments(data.results || [])).catch((err) => setError(getApiError(err)))
  useEffect(() => { load() }, [articleId]) // eslint-disable-line react-hooks/exhaustive-deps
  const submit = async (event) => { event.preventDefault(); if (!content.trim()) return; setSending(true); setError(''); try { const comment = await communityAPI.addArticleComment(articleId, content); setComments((current) => [comment, ...current]); setContent('') } catch (err) { setError(getApiError(err)) } finally { setSending(false) } }
  return <section className="comments-section"><div className="section-heading"><h2>Comments</h2><span>{comments.length} shown</span></div>{user ? <form className="comment-form" onSubmit={submit}><textarea aria-label="Comment" value={content} onChange={(event) => setContent(event.target.value)} placeholder="Share a helpful thought" maxLength={4000} rows="4"/><button className="button" disabled={sending}>{sending ? 'Posting...' : 'Post comment'}</button></form> : <p className="login-note">Log in to join the conversation.</p>}{error && <p className="error-message">{error}</p>}<div className="comments-list">{comments.map((comment) => <article className="comment" key={comment.id}><div className="comment-heading"><strong>{comment.author_name}</strong><time>{new Date(comment.created_at).toLocaleDateString()}</time></div><p>{comment.content}</p></article>)}{!comments.length && <p className="empty-state">Be the first to comment.</p>}</div></section>
}
