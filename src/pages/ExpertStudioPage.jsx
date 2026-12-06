import { useEffect, useMemo, useState } from 'react'
import { ArrowUpRight, BookOpen, Check, Clock3, PenLine, Plus, Sparkles } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { articleAPI, categoryAPI, getApiError, mediaAPI } from '../api/client'
import { useAuth } from '../context/auth-context'
import '../styles/studio.css'

const emptyDraft = { title: '', summary: '', body: '', category_id: '', featured_image: '' }
export default function ExpertStudioPage() {
  const { user } = useAuth(); const navigate = useNavigate(); const location = useLocation(); const [drafts, setDrafts] = useState([]); const [categories, setCategories] = useState([]); const [draft, setDraft] = useState(emptyDraft); const [draftId, setDraftId] = useState(null); const [message, setMessage] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false)
  const load = () => articleAPI.listDrafts().then((data) => setDrafts(data.results || [])).catch((err) => setError(getApiError(err)))
  useEffect(() => { if (!user) return; load(); categoryAPI.list().then(setCategories).catch((err) => setError(getApiError(err))) }, [user])
  const update = (field) => (event) => setDraft({ ...draft, [field]: event.target.value })
  const save = async (event) => { event.preventDefault(); setBusy(true); setError(''); try { const data = draftId ? await articleAPI.saveDraft(draftId, draft) : await articleAPI.createDraft(draft); setDraftId(data.draft.id); setDraft(data.draft); setMessage('Draft saved to your workspace.'); load() } catch (err) { setError(getApiError(err)) } finally { setBusy(false) } }
  const openDraft = async (id) => { try { const data = await articleAPI.getDraft(id); setDraftId(data.id); setDraft({ title: data.title || '', summary: data.summary || '', body: data.body || '', category_id: data.category_id || '', featured_image: data.featured_image || '' }); setMessage('Draft loaded.'); setError('') } catch (err) { setError(getApiError(err)) } }
  useEffect(() => {
    const openDraftId = location.state?.openDraftId
    if (!openDraftId || !user) return undefined
    const timer = window.setTimeout(() => openDraft(openDraftId), 0)
    return () => window.clearTimeout(timer)
  }, [location.state, user])
  const publish = async () => {
    setBusy(true); setError('')
    try {
      // A user can publish directly from the editor; persist the latest text first.
      const saved = draftId ? await articleAPI.saveDraft(draftId, draft) : await articleAPI.createDraft(draft)
      const data = await articleAPI.publishDraft(saved.draft.id)
      setMessage(data.message); setDraftId(null); setDraft(emptyDraft); load(); navigate(`/articles/${data.article.slug}`)
    } catch (err) { setError(getApiError(err)) } finally { setBusy(false) }
  }
  const uploadFeaturedImage = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setBusy(true); setError('')
    try {
      const data = await mediaAPI.uploadArticleImage(file)
      setDraft((current) => ({ ...current, featured_image: data.image_url }))
      setMessage('Featured image uploaded.')
    } catch (err) { setError(getApiError(err)) } finally { setBusy(false); event.target.value = '' }
  }
  const deleteDraft = async () => {
    if (!draftId) return
    setBusy(true); setError('')
    try {
      await articleAPI.deleteDraft(draftId)
      setDraftId(null); setDraft(emptyDraft); setMessage('Draft deleted.')
      load()
    } catch (err) { setError(getApiError(err)) } finally { setBusy(false) }
  }
  const wordCount = useMemo(() => draft.body.trim() ? draft.body.trim().split(/\s+/).length : 0, [draft.body]); const progress = Math.min(100, Math.round((Boolean(draft.title) * 25) + (Boolean(draft.summary) * 25) + (Boolean(draft.category_id) * 15) + Math.min(35, wordCount / 3)))
  if (!user) return <section className="page-section studio-gate"><span className="eyebrow">For published experts</span><h1>Your ideas deserve a thoughtful place.</h1><p>Log in to access the IN4 publishing studio.</p><button className="button" onClick={() => navigate('/login')}>Sign in to continue</button></section>
  return <section className="page-section studio-page premium-studio"><div className="studio-hero"><div><div className="studio-kicker"><span><Sparkles size={14} /> IN4 editorial workspace</span><span className="studio-live-dot" /> Private draft space</div><h1>Shape something worth reading.</h1><p>Turn your professional knowledge into clear, useful guidance for the IN4 community.</p></div><div className="studio-hero-mark"><PenLine size={28} /><span>Write with purpose</span></div></div>{message && <p className="success-message">{message}</p>}{error && <p className="error-message">{error}</p>}<div className="studio-layout"><aside className="draft-list premium-draft-list"><div className="draft-list-heading"><div><span className="eyebrow">Your workspace</span><h2>Drafts</h2></div><button type="button" className="new-draft-button" onClick={() => { setDraftId(null); setDraft(emptyDraft); setMessage('A fresh page is ready.'); setError('') }}><Plus size={16} /> New</button></div><div className="draft-count"><BookOpen size={14} /> {drafts.length} saved {drafts.length === 1 ? 'draft' : 'drafts'}</div>{drafts.map((item) => <button type="button" key={item.id} className={draftId === item.id ? 'draft-item active' : 'draft-item'} onClick={() => openDraft(item.id)}><span className="draft-item-icon"><PenLine size={14} /></span><span className="draft-item-copy"><strong>{item.title || 'Untitled draft'}</strong><small>{item.progress}% complete</small></span><ArrowUpRight size={14} /></button>)}{!drafts.length && <div className="draft-empty"><PenLine size={20} /><strong>Your next idea starts here.</strong><span>Create your first draft when inspiration strikes.</span></div>}</aside><form className="editor premium-editor" onSubmit={save}><div className="editor-toolbar"><span className="editor-mode"><span className="editor-mode-dot" /> Editing draft</span><span className="editor-time"><Clock3 size={14} /> {wordCount ? `${Math.max(1, Math.ceil(wordCount / 200))} min read` : 'Ready when you are'}</span></div><div className="editor-heading"><input className="editor-title" placeholder="Give your article a clear title" value={draft.title} onChange={update('title')} /><div className="editor-progress"><span style={{ width: `${progress}%` }} /></div><small>{progress}% ready to publish</small></div><textarea className="editor-summary" placeholder="Write a short summary that tells readers why this matters…" rows="3" value={draft.summary} onChange={update('summary')} /><div className="editor-fields"><select value={draft.category_id} onChange={update('category_id')}><option value="">Choose a topic</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select><label className="file-field">Featured image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadFeaturedImage} disabled={busy} /></label><span className="editor-guidance"><Check size={14} /> Keep it clear, practical, and useful.</span></div><textarea className="editor-body" placeholder="Start writing your insight…" rows="18" value={draft.body} onChange={update('body')} /><div className="editor-footer"><span>{wordCount} words · Your draft saves privately</span><div className="editor-actions"><button className="button" disabled={busy}>{busy ? 'Saving…' : <><Check size={16} /> Save draft</>}</button><button type="button" className="button button-light" onClick={publish} disabled={busy}><ArrowUpRight size={16} /> {busy ? 'Publishing…' : 'Publish article'}</button>{draftId && <button type="button" className="button button-danger" onClick={deleteDraft} disabled={busy}>Delete draft</button>}</div></div><small className="editor-note">Publishing checklist: a title of 10+ characters, a summary of 20+ characters, at least 100 words, and a topic. Publishing saves your latest changes first.</small></form></div></section>
}
