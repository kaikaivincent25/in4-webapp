import { useEffect, useMemo, useState } from 'react'
import { Check, ChevronRight, Clock3, FileText, Inbox, Search, ShieldCheck, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { articleAPI, expertAPI, getApiError } from '../api/client'
import { useAuth } from '../context/auth-context'
import '../styles/staff.css'

export default function StaffReviewPage() {
  const { user, loading } = useAuth(); const navigate = useNavigate(); const [revisions, setRevisions] = useState([]); const [applications, setApplications] = useState([]); const [applicationDocuments, setApplicationDocuments] = useState([]); const [selectedApplication, setSelectedApplication] = useState(null); const [selected, setSelected] = useState(null); const [note, setNote] = useState(''); const [search, setSearch] = useState(''); const [error, setError] = useState(''); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false)
  const [editorialSummary, setEditorialSummary] = useState(null)
  const load = () => articleAPI.reviewQueue().then((data) => setRevisions(data.results || [])).catch((err) => setError(getApiError(err)))
  const loadApplications = () => expertAPI.listStaffApplications().then((data) => setApplications(data.applications || [])).catch((err) => setError(getApiError(err)))
  const loadEditorialSummary = () => articleAPI.editorialSummary().then(setEditorialSummary).catch((err) => setError(getApiError(err)))
  useEffect(() => { if (user?.is_staff) { load(); loadApplications(); loadEditorialSummary() } }, [user])
  const review = async (status) => { if (!selected || (status === 'rejected' && !note.trim())) return; setBusy(true); setError(''); try { const data = await articleAPI.reviewRevision(selected.id, status, note); setMessage(data.message); setSelected(null); setNote(''); load() } catch (err) { setError(getApiError(err)) } finally { setBusy(false) } }
  const assign = async () => {
    if (!selected) return
    setBusy(true)
    setError('')
    try {
      const data = await articleAPI.assignRevision(selected.id)
      setSelected(data.revision)
      setMessage(data.message)
      load()
      loadEditorialSummary()
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusy(false)
    }
  }
  const verifyApplication = async (status) => {
    if (!selectedApplication) return
    if (status === 'rejected' && !note.trim()) return
    setBusy(true); setError('')
    try {
      const data = await expertAPI.verify(selectedApplication.id, { status, rejection_reason: status === 'rejected' ? note : null, badge_tier: status === 'verified' ? 'verified' : null })
      setMessage(data.message); setSelectedApplication(null); setNote(''); loadApplications()
    } catch (err) { setError(getApiError(err)) } finally { setBusy(false) }
  }
  const openApplicationDocuments = async (application) => {
    setSelectedApplication(application)
    setApplicationDocuments([])
    setNote('')
    setError('')
    try {
      const data = await expertAPI.listDocuments(application.id)
      setApplicationDocuments(data.documents || [])
    } catch (err) { setError(getApiError(err)) }
  }
  const downloadApplicationDocument = async (document) => {
    if (!selectedApplication) return
    try {
      const blob = await expertAPI.downloadDocument(selectedApplication.id, document.id)
      const url = URL.createObjectURL(blob)
      const link = window.document.createElement('a')
      link.href = url
      link.download = document.filename
      link.click()
      URL.revokeObjectURL(url)
    } catch (err) { setError(getApiError(err)) }
  }
  const visibleRevisions = useMemo(() => revisions.filter((revision) => `${revision.article_title} ${revision.author_name}`.toLowerCase().includes(search.toLowerCase())), [revisions, search])
  const initials = (name = '') => name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()
  if (loading) return <section className="page-section"><p>Loading review area…</p></section>
  if (!user?.is_staff) return <section className="page-section"><h1>Staff review</h1><p>You do not have permission to access this area.</p><button className="button" onClick={() => navigate('/')}>Return home</button></section>
  return <><section className="page-section staff-page"><div className="staff-hero"><div><div className="staff-kicker"><ShieldCheck size={15} /> Editorial workspace</div><h1>Review queue</h1><p>Make thoughtful decisions on proposed article changes before they reach the IN4 library.</p></div><div className="queue-health"><span className="health-dot" /><div><strong>{editorialSummary ? `${editorialSummary.pending} pending` : 'Queue is live'}</strong><small>{editorialSummary ? `Oldest waiting ${editorialSummary.oldest_pending_hours}h · ${editorialSummary.assigned} assigned` : 'Updated just now'}</small></div></div></div>{message && <p className="success-message staff-alert">{message}</p>}{error && <p className="error-message staff-alert">{error}</p>}<div className="queue-stats"><div><span className="stat-icon peach"><Inbox size={17} /></span><small>Article revisions</small><strong>{editorialSummary?.pending ?? revisions.length}</strong></div><div><span className="stat-icon blue"><Clock3 size={17} /></span><small>Assigned reviews</small><strong>{editorialSummary?.assigned ?? 0}</strong></div><div><span className="stat-icon green"><Check size={17} /></span><small>Reviewed outcomes</small><strong>{(editorialSummary?.approved ?? 0) + (editorialSummary?.rejected ?? 0)}</strong></div></div><section className="expert-review-strip"><div className="section-heading"><div><span className="eyebrow">Expert verification</span><h2>Pending applications</h2></div></div><div className="expert-review-list">{applications.map((application) => <button type="button" key={application.id} className={selectedApplication?.id === application.id ? 'review-item active' : 'review-item'} onClick={() => openApplicationDocuments(application)}><span className="review-avatar">{initials(application.name)}</span><span className="review-item-copy"><strong>{application.name}</strong><span>{application.profession}</span><small>{application.organization || application.email}</small></span><ChevronRight size={16} /></button>)}</div>{selectedApplication && <div className="application-detail"><h3>{selectedApplication.name}</h3><p>{selectedApplication.profession}{selectedApplication.organization ? ` · ${selectedApplication.organization}` : ''}</p><p>{selectedApplication.bio || 'No professional bio provided.'}</p><p><strong>License:</strong> {selectedApplication.license_number || 'Not provided'} · {selectedApplication.license_issuer || 'Issuer not provided'}</p><div className="application-documents">{applicationDocuments.map((document) => <button type="button" className="text-link" key={document.id} onClick={() => downloadApplicationDocument(document)}><FileText size={14} /> {document.filename}</button>)}</div><textarea rows="3" maxLength={1000} placeholder="Required rejection reason" value={note} onChange={(event) => setNote(event.target.value)} /><div className="review-actions"><button className="button button-approve" disabled={busy} onClick={() => verifyApplication('verified')}><Check size={17} /> Verify expert</button><button className="button button-danger" disabled={busy || !note.trim()} onClick={() => verifyApplication('rejected')}><X size={17} /> Reject</button></div></div>}{!applications.length && <p className="empty-state">No expert applications are pending review.</p>}</section><div className="review-layout"><aside className="review-list"><div className="queue-list-heading"><div><span className="eyebrow">Inbox</span><h2>Needs your eyes</h2></div><span className="queue-count">{visibleRevisions.length}</span></div><label className="review-search"><Search size={16} /><input aria-label="Search review queue" maxLength={120} placeholder="Search submissions" value={search} onChange={(event) => setSearch(event.target.value)} /></label><div className="review-items">{visibleRevisions.map((revision) => <button className={selected?.id === revision.id ? 'review-item active' : 'review-item'} key={revision.id} onClick={() => { setSelected(revision); setNote(''); setMessage('') }}><span className="review-avatar">{initials(revision.author_name)}</span><span className="review-item-copy"><strong>{revision.article_title}</strong><span>{revision.author_name}</span><small><Clock3 size={12} /> {new Date(revision.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</small></span><ChevronRight className="review-chevron" size={16} /></button>)}{!visibleRevisions.length && <p className="empty-state">{search ? 'No submissions match your search.' : 'The review queue is clear.'}</p>}</div></aside><div className="review-detail">{selected ? <><div className="review-heading"><div><div className="detail-label"><FileText size={14} /> Proposed revision</div><h2>{selected.title}</h2><p>{selected.change_note || 'No change note was provided.'}</p></div>  <div className="review-assignment">{selected.assigned_reviewer_name ? <span className="review-status">Assigned to {selected.assigned_reviewer_name}</span> : <button type="button" className="button button-light" disabled={busy} onClick={assign}>Assign to me</button>}</div></div><div className="revision-meta"><span><strong>Submitted by</strong>{selected.author_name}</span><span><strong>Submitted</strong>{new Date(selected.created_at).toLocaleDateString(undefined, { dateStyle: 'medium' })}</span><span><strong>Revision ID</strong>#{selected.id}</span></div><div className="comparison"><div className="comparison-pane current"><div className="pane-heading"><span>Current article</span><small>Live version</small></div><h4>{selected.current_title}</h4><p>{selected.current_summary}</p><div className="review-body">{selected.current_body}</div></div><div className="comparison-pane proposed"><div className="pane-heading"><span>Proposed article</span><small>Awaiting approval</small></div><h4>{selected.title}</h4><p>{selected.summary}</p><div className="review-body">{selected.body}</div></div></div><div className="decision-box"><div><strong>Decision note</strong><span>Required when rejecting a revision</span></div><textarea rows="3" maxLength={1000} placeholder="Add context for the author or next reviewer…" value={note} onChange={(event) => setNote(event.target.value)} /></div><div className="review-actions"><button className="button button-approve" disabled={busy} onClick={() => review('approved')}><Check size={17} /> Approve changes</button><button className="button button-danger" disabled={busy || !note.trim()} onClick={() => review('rejected')}><X size={17} /> Request changes</button></div></> : <div className="detail-empty"><div className="empty-illustration"><FileText size={24} /></div><h2>Choose a submission</h2><p>Select a revision from the queue to compare the live and proposed versions side by side.</p></div>}  </div></div></section></>
  }
