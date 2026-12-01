import { useEffect, useState } from 'react'
import { ArrowLeft, BookOpen, BriefcaseBusiness, CalendarDays, Languages, MapPin, MessageCircle, Quote, Video } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { communityAPI, expertAPI, getApiError } from '../api/client'
import ArticleCard from '../components/ArticleCard'
import ExpertAvatar from '../components/ExpertAvatar'
import VerifiedBadge from '../components/VerifiedBadge'
import { useAuth } from '../context/auth-context'

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function ExpertProfilePage() {
  const { slug } = useParams()
  const { user } = useAuth()
  const [expert, setExpert] = useState(null)
  const [comments, setComments] = useState([])
  const [eligibility, setEligibility] = useState(null)
  const [content, setContent] = useState('')
  const [relationship, setRelationship] = useState('')
  const [vouchNote, setVouchNote] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [availability, setAvailability] = useState([])
  const [consultation, setConsultation] = useState({ startsAt: '', method: 'Online', topic: '', notes: '' })
  const [bookingBusy, setBookingBusy] = useState(false)

  useEffect(() => {
    expertAPI.get(slug).then(setExpert).catch((err) => setError(getApiError(err)))
    communityAPI.listExpertComments(slug).then((data) => setComments(data.results || [])).catch((err) => setError(getApiError(err)))
    expertAPI.publicAvailability(slug).then(setAvailability).catch(() => setAvailability([]))
  }, [slug])

  useEffect(() => {
    if (user) communityAPI.expertCommentEligibility(slug).then(setEligibility).catch((err) => setError(getApiError(err)))
  }, [slug, user])

  const comment = async (event) => {
    event.preventDefault()
    if (!content.trim()) return
    try {
      const item = await communityAPI.addExpertComment(slug, content)
      setComments((current) => [item, ...current])
      setContent('')
      setEligibility({ ...eligibility, can_comment: false, already_commented: true })
    } catch (err) {
      setError(getApiError(err))
    }
  }

  const vouch = async (event) => {
    event.preventDefault()
    try {
      const result = await expertAPI.vouch(expert.id, relationship, vouchNote)
      setMessage(result.message)
      setRelationship('')
      setVouchNote('')
    } catch (err) {
      setError(getApiError(err))
    }
  }

  const requestConsultation = async (event) => {
    event.preventDefault()
    if (!consultation.startsAt || !consultation.topic.trim()) return
    setBookingBusy(true)
    setError('')
    try {
      const result = await expertAPI.createConsultation({
        expert_id: expert.id,
        starts_at: new Date(consultation.startsAt).toISOString(),
        duration_minutes: 30,
        consultation_method: consultation.method,
        topic: consultation.topic.trim(),
        notes: consultation.notes.trim() || null,
      })
      setMessage(`Consultation request sent. Status: ${result.status}.`)
      setConsultation({ startsAt: '', method: 'Online', topic: '', notes: '' })
    } catch (err) {
      setError(getApiError(err))
    } finally {
      setBookingBusy(false)
    }
  }

  if (error && !expert) return <section className="page-section"><p className="error-message">{error}</p></section>
  if (!expert) return <section className="page-section"><p>Loading profile…</p></section>

  return <section className="page-section expert-profile-page">
    <Link to="/experts" className="text-link expert-back-link"><ArrowLeft size={16} aria-hidden="true" /> Expert directory</Link>
    <header className="profile-hero">
      <ExpertAvatar name={expert.name} image={expert.profile_image} large />
      <div className="profile-hero-copy">
        <div className="profile-identity">
          <div>
            <span className="eyebrow">Meet your expert</span>
            <h1>{expert.name}</h1>
            <p className="expert-role">{expert.profession_display}{expert.organization && ` · ${expert.organization}`}</p>
          </div>
          <VerifiedBadge label={expert.badge_display || 'Verified expert'} />
        </div>
        <p className="profile-bio">{expert.bio || 'A verified professional sharing trusted knowledge on IN4.'}</p>
        <div className="profile-stats" aria-label="Expert profile highlights">
          <span><strong><BookOpen size={16} aria-hidden="true" />{expert.article_count}</strong>{expert.article_count === 1 ? 'Published article' : 'Published articles'}</span>
          <span><strong><Quote size={16} aria-hidden="true" />{expert.vouch_count}</strong>{expert.vouch_count === 1 ? 'Community vouch' : 'Community vouches'}</span>
          {expert.verified_at && <span><strong><CalendarDays size={16} aria-hidden="true" />{formatDate(expert.verified_at)}</strong>Verified on IN4</span>}
        </div>
      </div>
    </header>

    <div className="expert-info-grid">
      <section className="expert-info-card">
        <span className="eyebrow">Areas of expertise</span>
        <p>{expert.expertise_areas || 'This expert has not added specific areas yet.'}</p>
      </section>
      <section className="expert-info-card">
        <span className="eyebrow">Professional details</span>
        <dl className="expert-detail-list">
          <div><dt><BriefcaseBusiness size={15} aria-hidden="true" />Organization</dt><dd>{expert.organization || 'Not listed'}</dd></div>
          <div><dt><MapPin size={15} aria-hidden="true" />Location</dt><dd>{expert.location || 'Not listed'}</dd></div>
          <div><dt><Languages size={15} aria-hidden="true" />Languages</dt><dd>{expert.languages || 'Not listed'}</dd></div>
          <div><dt><Video size={15} aria-hidden="true" />Consultation</dt><dd>{expert.consultation_methods || 'Not listed'}</dd></div>
        </dl>
      </section>
    </div>

    {message && <p className="success-message">{message}</p>}
    {error && <p className="error-message">{error}</p>}

    {user ? <section className="expert-consultation-card">
      <span className="eyebrow">Request guidance</span>
      <h2>Consult with {expert.name}</h2>
      {availability.length > 0 && <p className="consultation-availability">General availability: {availability.map((item) => `${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][item.weekday]} ${item.start_time}-${item.end_time}`).join(', ')}</p>}
      <form className="consultation-form" onSubmit={requestConsultation}>
        <label>Date and time<input type="datetime-local" required value={consultation.startsAt} onChange={(event) => setConsultation({ ...consultation, startsAt: event.target.value })} /></label>
        <label>Consultation method<select value={consultation.method} onChange={(event) => setConsultation({ ...consultation, method: event.target.value })}><option value="Online">Online</option><option value="Phone">Phone</option><option value="In person">In person</option></select></label>
        <label>What would you like help with?<input required maxLength={200} value={consultation.topic} onChange={(event) => setConsultation({ ...consultation, topic: event.target.value })} placeholder="Brief topic" /></label>
        <label>Context<textarea maxLength={3000} rows="3" value={consultation.notes} onChange={(event) => setConsultation({ ...consultation, notes: event.target.value })} placeholder="Share only what is necessary" /></label>
        <button className="button" disabled={bookingBusy}>{bookingBusy ? 'Sending request…' : 'Request consultation'}</button>
      </form>
    </section> : <p className="login-note">Log in to request a consultation with this verified expert.</p>}

    <section className="expert-articles-section">
      <div className="section-heading">
        <div><span className="eyebrow">Ideas and insights</span><h2>Articles by {expert.name}</h2></div>
        <span className="section-count">{expert.article_count} {expert.article_count === 1 ? 'article' : 'articles'}</span>
      </div>
      {expert.articles?.length
        ? <div className="card-grid">{expert.articles.map((article) => <ArticleCard key={article.id} article={article} />)}</div>
        : <p className="empty-state">This expert has not published any articles yet.</p>}
    </section>

    {expert.vouches?.length > 0 && <section className="expert-vouches">
      <div className="section-heading">
        <div><span className="eyebrow">Trusted by the community</span><h2>Community vouches</h2></div>
        <span className="section-count">{expert.vouch_count} shared</span>
      </div>
      <div className="expert-vouch-list">{expert.vouches.map((vouchItem, index) => <article key={`${vouchItem.created_at}-${index}`}>
        <Quote size={18} aria-hidden="true" />
        <div><strong>{vouchItem.name}</strong><span>{vouchItem.relationship_type}</span>
          {vouchItem.note && <p>{vouchItem.note}</p>}
          <time dateTime={vouchItem.created_at}>{formatDate(vouchItem.created_at)}</time>
        </div>
      </article>)}</div>
    </section>}

    <section className="comments-section expert-comments">
      <div className="section-heading">
        <div><span className="eyebrow">Community conversation</span><h2>Profile comments</h2></div>
        <span className="section-count">{comments.length} {comments.length === 1 ? 'comment' : 'comments'}</span>
      </div>
      {user && eligibility?.can_comment && <form className="comment-form" onSubmit={comment}>
        <label className="sr-only" htmlFor="expert-profile-comment">Write a profile comment</label>
        <textarea id="expert-profile-comment" value={content} onChange={(event) => setContent(event.target.value)} placeholder="Share what you found useful" maxLength={1500} rows="4" />
        <button className="button"><MessageCircle size={16} aria-hidden="true" /> Post comment</button>
      </form>}
      {!user && <p className="login-note">Log in after reading an article to comment on this profile.</p>}
      {comments.length
        ? comments.map((item) => <article className="comment" key={item.id}>
          <div className="comment-heading"><strong>{item.author_name}</strong><time dateTime={item.created_at}>{formatDate(item.created_at)}</time></div>
          <p>{item.content}</p>
        </article>)
        : <p className="expert-comments-empty">No comments yet. Read an article and share what you found useful.</p>}
    </section>

    {user && <form className="application-form expert-vouch-form" onSubmit={vouch}>
      <span className="eyebrow">Know this expert?</span>
      <h2>Share a community vouch</h2>
      <p>Help others get to know this professional by describing your connection.</p>
      <input required maxLength="80" value={relationship} onChange={(event) => setRelationship(event.target.value)} placeholder="Your relationship (for example, colleague)" aria-label="Your relationship to the expert" />
      <textarea maxLength="500" value={vouchNote} onChange={(event) => setVouchNote(event.target.value)} placeholder="Add a note (optional)" rows="3" aria-label="Optional vouch note" />
      <button className="button">Submit vouch</button>
    </form>}
  </section>
}
