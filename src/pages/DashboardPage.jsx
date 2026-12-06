import { useEffect, useState } from 'react'
import { ArrowUpRight, BookOpen, Check, Clock3, Compass, LockKeyhole, PenLine, ShieldCheck, Sparkles, UserRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { articleAPI, authAPI, categoryAPI, emitAlert, engagementAPI, expertAPI, getApiError, mediaAPI } from '../api/client'
import ArticleCard from '../components/ArticleCard'
import { LoadingState } from '../components/AsyncState'
import { useAuth } from '../context/auth-context'
import { validateFiles } from '../utils/fileValidation'
import '../styles/dashboard.css'

export default function DashboardPage() {
  const { user, loading, refreshProfile } = useAuth()
  const navigate = useNavigate()
  const [saved, setSaved] = useState([]); const [history, setHistory] = useState([]); const [stats, setStats] = useState(null)
  const [drafts, setDrafts] = useState([])
  const [categories, setCategories] = useState([])
  const [topicPreferences, setTopicPreferences] = useState([])
  const [recommendations, setRecommendations] = useState(null)
  const [consultations, setConsultations] = useState([])
  const [availability, setAvailability] = useState([])
  const [availabilityDraft, setAvailabilityDraft] = useState({ weekday: '1', startTime: '09:00', endTime: '17:00', duration: '30' })
  const [collections, setCollections] = useState([])
  const [collectionDraft, setCollectionDraft] = useState({ name: '', description: '' })
  const [selectedCollection, setSelectedCollection] = useState(null)
  const [collectionArticles, setCollectionArticles] = useState([])
  const [profile, setProfile] = useState({ firstName: '', lastName: '' }); const [passwords, setPasswords] = useState({ oldPassword: '', newPassword: '', newPasswordConfirm: '' }); const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [error, setError] = useState(''); const [message, setMessage] = useState(''); const [busy, setBusy] = useState(false)
  useEffect(() => { if (!user) return; Promise.all([engagementAPI.saved(), engagementAPI.history(), engagementAPI.savedCount(), engagementAPI.topicPreferences(), engagementAPI.recommendations(), categoryAPI.list(), expertAPI.myConsultations(), expertAPI.myAvailability().catch(() => []), engagementAPI.collections()]).then(([savedData, historyData, savedCount, preferences, recommendationData, categoryData, consultationData, availabilityData, collectionData]) => { setSaved(savedData.results || []); setHistory(historyData.results || []); setStats(savedCount); setTopicPreferences(preferences.category_slugs || []); setRecommendations(recommendationData); setCategories(categoryData); setConsultations(consultationData); setAvailability(availabilityData); setCollections(collectionData) }).catch((err) => setError(getApiError(err))) }, [user])
  useEffect(() => { if (!user?.is_provider) return; articleAPI.listDrafts().then((data) => setDrafts(data.results || [])).catch(() => {}) }, [user])
  const updateProfile = async (event) => { event.preventDefault(); setBusy(true); setError(''); try { await authAPI.updateProfile({ firstName: profile.firstName.trim() || user.first_name?.trim() || null, lastName: profile.lastName.trim() || user.last_name?.trim() || null }); setMessage('Your profile has been updated.'); emitAlert('Your profile has been updated.', 'success') } catch (err) { setError(getApiError(err)) } finally { setBusy(false) } }
  const changePassword = async (event) => { event.preventDefault(); setBusy(true); setError(''); try { await authAPI.changePassword(passwords); setPasswords({ oldPassword: '', newPassword: '', newPasswordConfirm: '' }); setShowPasswordForm(false); setMessage('Your password has been changed successfully.'); } catch (err) { setError(getApiError(err)) } finally { setBusy(false) } }
  const resendVerification = async () => { setBusy(true); setError(''); try { const data = await authAPI.resendVerificationEmail(); setMessage(data.message); emitAlert(data.message, 'success') } catch (err) { setError(getApiError(err)) } finally { setBusy(false) } }
  const toggleTopic = (slug) => setTopicPreferences((current) => current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug])
  const saveTopicPreferences = async () => {
    setBusy(true)
    setError('')
    try {
      const preferences = await engagementAPI.updateTopicPreferences(topicPreferences)
      setTopicPreferences(preferences.category_slugs || [])
      const recommendationData = await engagementAPI.recommendations()
      setRecommendations(recommendationData)
      setMessage('Your topic preferences have been updated.')
      emitAlert('Your topic preferences have been updated.', 'success')
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusy(false)
    }
  }
  const updateConsultation = async (requestId, action) => {
    setBusy(true)
    setError('')
    try {
      const updated = await expertAPI.updateConsultation(requestId, action)
      setConsultations((current) => current.map((item) => item.id === updated.id ? updated : item))
      setMessage(`Consultation request ${action === 'confirm' ? 'confirmed' : action === 'decline' ? 'declined' : action === 'cancel' ? 'cancelled' : 'completed'}.`)
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusy(false)
    }
  }
  const addAvailability = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const row = await expertAPI.addAvailability({
        weekday: Number(availabilityDraft.weekday),
        start_time: availabilityDraft.startTime,
        end_time: availabilityDraft.endTime,
        duration_minutes: Number(availabilityDraft.duration),
        timezone: 'Africa/Nairobi',
      })
      setAvailability((current) => [...current, row])
      setMessage('Availability window added.')
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusy(false)
    }
  }
  const removeAvailability = async (availabilityId) => {
    setBusy(true)
    setError('')
    try {
      await expertAPI.deleteAvailability(availabilityId)
      setAvailability((current) => current.filter((item) => item.id !== availabilityId))
      setMessage('Availability window removed.')
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusy(false)
    }
  }
  const createCollection = async (event) => {
    event.preventDefault()
    if (!collectionDraft.name.trim()) return
    setBusy(true)
    setError('')
    try {
      const collection = await engagementAPI.createCollection(collectionDraft.name, collectionDraft.description)
      setCollections((current) => [collection, ...current])
      setCollectionDraft({ name: '', description: '' })
      setMessage('Reading collection created.')
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusy(false)
    }
  }
  const openCollection = async (collection) => {
    setSelectedCollection(collection)
    try {
      const items = await engagementAPI.collectionArticles(collection.id)
      setCollectionArticles(items)
    } catch (err) {
      setError(getApiError(err))
    }
  }
  const deleteCollection = async (collectionId) => {
    setBusy(true)
    setError('')
    try {
      await engagementAPI.deleteCollection(collectionId)
      setCollections((current) => current.filter((item) => item.id !== collectionId))
      if (selectedCollection?.id === collectionId) {
        setSelectedCollection(null)
        setCollectionArticles([])
      }
      setMessage('Reading collection deleted.')
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBusy(false)
    }
  }
  const uploadProfileImage = async (event) => { const file = event.target.files?.[0]; if (!file) return; const validationError = validateFiles([file], ['image/jpeg', 'image/png', 'image/webp']); if (validationError) { setError(validationError); emitAlert(validationError); event.target.value = ''; return } setBusy(true); setError(''); try { await mediaAPI.uploadProfileImage(file); await refreshProfile(); setMessage('Your profile image has been updated.'); emitAlert('Your profile image has been updated.', 'success') } catch (err) { setError(getApiError(err)) } finally { setBusy(false) } }
  const removeProfileImage = async () => { setBusy(true); setError(''); try { await mediaAPI.removeProfileImage(); await refreshProfile(); setMessage('Your profile image has been removed.'); emitAlert('Your profile image has been removed.', 'success') } catch (err) { setError(getApiError(err)) } finally { setBusy(false) } }
  if (loading) return <section className="page-section"><LoadingState label="Preparing your dashboard" /></section>
  if (!user) return <section className="page-section welcome-panel"><span className="eyebrow">Your personal space</span><h1>Your IN4 dashboard</h1><p>Log in to save articles, track your reading, and connect with trusted experts.</p><Link to="/login" className="button">Log in to continue</Link></section>
  const savedCount = stats?.saved_count ?? saved.length
  return <section className="page-section dashboard-page">
    <div className="dashboard-hero"><div className="dashboard-hero-copy"><div className="dashboard-kicker"><Sparkles size={15} /> YOUR IN4 SPACE</div><h1>Welcome back, {user.first_name || user.email}</h1><p>A thoughtful place to keep the ideas, stories, and support that help you move forward.</p><div className="dashboard-hero-actions"><Link to="/articles" className="button">Explore the library <ArrowUpRight size={16} /></Link><Link to="/experts" className="dashboard-secondary-link">Find an expert</Link></div></div><div className="dashboard-orbit" aria-hidden="true"><span className="orbit-ring orbit-ring-one" /><span className="orbit-ring orbit-ring-two" /><span className="orbit-core"><Compass size={27} /></span><span className="orbit-label">YOUR<br />NEXT STEP</span></div></div>
     {message && <p className="success-message"><Check size={16} /> {message}</p>}{error && <p className="error-message">{error}</p>}
     {user.is_provider && <div className="dashboard-section drafts-section"><div className="section-heading"><div><span className="eyebrow">Professional tools</span><h2>Your article drafts</h2><p className="section-description">Pick up where you left off or start a new article.</p></div><Link to="/studio" className="text-link">Open studio <ArrowUpRight size={15} /></Link></div>{drafts.length ? <div className="draft-dashboard-list">{drafts.slice(0, 4).map((draft) => <button type="button" className="draft-dashboard-item" key={draft.id} onClick={() => navigate('/studio', { state: { openDraftId: draft.id } })}><span><strong>{draft.title || 'Untitled draft'}</strong><small>{draft.progress}% complete · Updated {new Date(draft.updated_at).toLocaleDateString()}</small></span><ArrowUpRight size={16} /></button>)}</div> : <div className="empty-state dashboard-empty"><PenLine size={20} /><div><strong>No drafts yet.</strong><p>Open the studio to turn your next idea into an article.</p></div><Link to="/studio" className="text-link">Create a draft <ArrowUpRight size={14} /></Link></div>}</div>}
    <div className="dashboard-section recommendations-section">
      <div className="section-heading"><div><span className="eyebrow">{recommendations?.reason || 'For you'}</span><h2>{recommendations?.headline || 'Recommended reading'}</h2></div><Link to="/articles" className="text-link">Explore library <ArrowUpRight size={15} /></Link></div>
      {recommendations?.results?.length
        ? <div className="card-grid">{recommendations.results.map((article) => <ArticleCard key={article.id} article={article} />)}</div>
        : <div className="empty-state dashboard-empty"><Sparkles size={20} /><div><strong>Your recommendations will grow as you explore.</strong><p>Select topics below or open a few articles.</p></div></div>}
    </div>
    <div className="dashboard-section topic-preferences-section">
      <div className="section-heading"><div><span className="eyebrow">Shape your reading</span><h2>Topics that interest you</h2><p className="section-description">Choose the subjects you want IN4 to prioritise.</p></div><button type="button" className="button" onClick={saveTopicPreferences} disabled={busy || topicPreferences.length === 0}>{busy ? 'Saving…' : 'Save topics'}</button></div>
      <div className="topic-chip-list">{categories.map((category) => <button type="button" key={category.id} className={topicPreferences.includes(category.slug) ? 'topic-chip active' : 'topic-chip'} aria-pressed={topicPreferences.includes(category.slug)} onClick={() => toggleTopic(category.slug)}>{category.name}</button>)}</div>
    </div>
    <div className="dashboard-section scheduling-section">
      <div className="section-heading"><div><span className="eyebrow">Expert guidance</span><h2>Consultations</h2><p className="section-description">Review requests and upcoming sessions.</p></div></div>
      {user.is_provider && <div className="availability-panel"><div><span className="eyebrow">Weekly availability</span><div className="availability-list">{availability.map((item) => <span key={item.id}>{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][item.weekday]} {item.start_time}-{item.end_time}<button type="button" onClick={() => removeAvailability(item.id)} disabled={busy} aria-label="Remove availability">×</button></span>)}</div></div><form className="availability-form" onSubmit={addAvailability}><select value={availabilityDraft.weekday} onChange={(event) => setAvailabilityDraft({ ...availabilityDraft, weekday: event.target.value })}><option value="0">Sunday</option><option value="1">Monday</option><option value="2">Tuesday</option><option value="3">Wednesday</option><option value="4">Thursday</option><option value="5">Friday</option><option value="6">Saturday</option></select><input type="time" value={availabilityDraft.startTime} onChange={(event) => setAvailabilityDraft({ ...availabilityDraft, startTime: event.target.value })} /><input type="time" value={availabilityDraft.endTime} onChange={(event) => setAvailabilityDraft({ ...availabilityDraft, endTime: event.target.value })} /><select value={availabilityDraft.duration} onChange={(event) => setAvailabilityDraft({ ...availabilityDraft, duration: event.target.value })}><option value="30">30 min</option><option value="45">45 min</option><option value="60">60 min</option></select><button className="button" disabled={busy}>Add</button></form></div>}
      <div className="consultation-list">{consultations.map((item) => <article className="consultation-request" key={item.id}><div><span className={`consultation-status status-${item.status}`}>{item.status}</span><h3>{item.topic}</h3><p>{new Date(item.starts_at).toLocaleString()} · {item.duration_minutes} min · {item.consultation_method}</p><small>{user.is_provider ? `Requested by ${item.requester_name}` : `With ${item.expert_name}`}</small></div><div className="consultation-actions">{item.status === 'pending' && user.is_provider && <><button type="button" className="button" onClick={() => updateConsultation(item.id, 'confirm')} disabled={busy}>Confirm</button><button type="button" className="button button-light" onClick={() => updateConsultation(item.id, 'decline')} disabled={busy}>Decline</button></>}{item.status === 'confirmed' && <><button type="button" className="button button-light" onClick={() => updateConsultation(item.id, 'cancel')} disabled={busy}>Cancel</button>{user.is_provider && <button type="button" className="button" onClick={() => updateConsultation(item.id, 'complete')} disabled={busy}>Complete</button>}</>}</div></article>)}</div>
      {!consultations.length && <div className="empty-state dashboard-empty"><Clock3 size={20} /><div><strong>No consultation requests yet.</strong><p>Requests will appear here for both readers and verified experts.</p></div></div>}
    </div>
    <div className="dashboard-section collections-section">
      <div className="section-heading"><div><span className="eyebrow">Your reading library</span><h2>Collections</h2><p className="section-description">Organise saved ideas into named lists.</p></div></div>
      <form className="collection-create-form" onSubmit={createCollection}><input required maxLength={80} value={collectionDraft.name} onChange={(event) => setCollectionDraft({ ...collectionDraft, name: event.target.value })} placeholder="Collection name" /><input maxLength={500} value={collectionDraft.description} onChange={(event) => setCollectionDraft({ ...collectionDraft, description: event.target.value })} placeholder="Optional description" /><button className="button" disabled={busy}>Create</button></form>
      <div className="collection-grid">{collections.map((collection) => <article className={selectedCollection?.id === collection.id ? 'collection-card active' : 'collection-card'} key={collection.id}><button type="button" className="collection-open" onClick={() => openCollection(collection)}><strong>{collection.name}</strong><span>{collection.article_count} {collection.article_count === 1 ? 'article' : 'articles'}</span>{collection.description && <p>{collection.description}</p>}</button><button type="button" className="collection-delete" onClick={() => deleteCollection(collection.id)} disabled={busy} aria-label={`Delete ${collection.name}`}>×</button></article>)}</div>
      {selectedCollection && <div className="collection-detail"><div className="section-heading"><div><span className="eyebrow">Collection</span><h2>{selectedCollection.name}</h2></div></div>{collectionArticles.length ? <div className="card-grid">{collectionArticles.map((item) => <ArticleCard key={item.id} article={item.article} />)}</div> : <div className="empty-state dashboard-empty"><BookOpen size={20} /><div><strong>This collection is empty.</strong><p>Add articles from any article detail page.</p></div></div>}</div>}
      {!collections.length && <div className="empty-state dashboard-empty"><BookOpen size={20} /><div><strong>Create your first reading collection.</strong><p>Group articles by a topic, project or decision.</p></div></div>}
    </div>
    <div className="dashboard-overview"><div className="overview-heading"><span className="eyebrow">Your overview</span><span className="overview-note">Small steps, useful progress</span></div><div className="dashboard-grid"><div className="dashboard-stat stat-saved"><span className="stat-icon"><BookOpen size={18} /></span><span className="stat-label">Saved articles</span><strong>{savedCount}</strong><p>Ready whenever you are.</p><Link to="/articles" className="stat-link">Browse library <ArrowUpRight size={14} /></Link></div><div className="dashboard-stat stat-history"><span className="stat-icon"><Clock3 size={18} /></span><span className="stat-label">Reading history</span><strong>{history.length}</strong><p>Stories explored so far.</p><Link to="#history" className="stat-link">View history <ArrowUpRight size={14} /></Link></div><div className="dashboard-cta"><span className="cta-icon"><UserRound size={18} /></span><span className="stat-label">Need a little guidance?</span><h3>Talk to someone who gets it.</h3><p>Connect with a verified professional for thoughtful, practical help.</p><Link to="/experts" className="cta-link">Meet the experts <ArrowUpRight size={15} /></Link></div></div></div>
    <div className="dashboard-section account-section"><div className="section-heading"><div><span className="eyebrow">Keep your details current</span><h2>Account settings</h2></div><span className="section-caption"><ShieldCheck size={16} /> Private &amp; secure</span></div><div className="settings-layout"><form className="application-form profile-form" onSubmit={updateProfile}><div className="form-card-heading"><span className="form-icon"><UserRound size={17} /></span><div><h3>Profile details</h3><p>Make your IN4 experience feel like yours.</p></div><button className="button" disabled={busy}>Save changes</button></div><div className="form-row"><label>First name<input value={profile.firstName || user.first_name || ''} onChange={(event) => setProfile({ ...profile, firstName: event.target.value })} placeholder="First name" /></label><label>Last name<input value={profile.lastName || user.last_name || ''} onChange={(event) => setProfile({ ...profile, lastName: event.target.value })} placeholder="Last name" /></label></div><label className="file-field">Profile image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={uploadProfileImage} disabled={busy} /></label>{user.profile_image && <button type="button" className="button button-light" onClick={removeProfileImage} disabled={busy}>Remove profile image</button>}</form><div className="security-column"><div className="security-card"><span className="form-icon"><LockKeyhole size={17} /></span><div><span className="eyebrow">Security</span><h3>Keep your account protected</h3><p>{user.is_email_verified ? 'Email address verified.' : 'Verify your email address.'}</p></div>{!user.is_email_verified && <button type="button" className="button button-light" onClick={resendVerification} disabled={busy}>Verify email</button>}<button type="button" className="button button-light" onClick={() => setShowPasswordForm((current) => !current)}>{showPasswordForm ? 'Close' : 'Change password'}</button></div>{showPasswordForm && <form className="application-form password-form" onSubmit={changePassword}><h3>Change password</h3><input type="password" required placeholder="Current password" value={passwords.oldPassword} onChange={(event) => setPasswords({ ...passwords, oldPassword: event.target.value })} /><input type="password" required placeholder="New password" value={passwords.newPassword} onChange={(event) => setPasswords({ ...passwords, newPassword: event.target.value })} /><input type="password" required placeholder="Confirm new password" value={passwords.newPasswordConfirm} onChange={(event) => setPasswords({ ...passwords, newPasswordConfirm: event.target.value })} /><button className="button" disabled={busy}>Update password</button></form>}</div></div></div>
    <div className="dashboard-section library-section"><div className="section-heading"><div><span className="eyebrow">Your library</span><h2>Saved articles</h2><p className="section-description">The stories you chose to keep close.</p></div><Link to="/articles" className="text-link">Find more <ArrowUpRight size={15} /></Link></div><div className="card-grid">{saved.map((item) => <ArticleCard key={item.id} article={item.article} initiallySaved />)}</div>{!saved.length && <div className="empty-state dashboard-empty"><BookOpen size={20} /><div><strong>Your library is waiting for its first story.</strong><p>Save articles as you explore, and they’ll be here when you need them.</p></div><Link to="/articles" className="text-link">Explore articles <ArrowUpRight size={14} /></Link></div>}</div>
    <div className="dashboard-section history-section" id="history"><div className="section-heading"><div><span className="eyebrow">A look back</span><h2>Reading history</h2><p className="section-description">Pick up where your curiosity left off.</p></div></div><div className="card-grid">{history.slice(0, 3).map((item) => <ArticleCard key={item.id} article={item.article} />)}</div>{!history.length && <div className="empty-state dashboard-empty"><Clock3 size={20} /><div><strong>Your reading trail starts here.</strong><p>Open an article and your recent reads will appear in this space.</p></div></div>}</div>
  </section>
}
