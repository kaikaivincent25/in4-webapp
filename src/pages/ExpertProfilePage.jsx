import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { communityAPI, expertAPI, getApiError } from '../api/client'
import ArticleCard from '../components/ArticleCard'
import ExpertAvatar from '../components/ExpertAvatar'
import { useAuth } from '../context/auth-context'

export default function ExpertProfilePage() {
  const { slug } = useParams(); const { user } = useAuth(); const [expert, setExpert] = useState(null); const [comments, setComments] = useState([]); const [eligibility, setEligibility] = useState(null); const [content, setContent] = useState(''); const [relationship, setRelationship] = useState(''); const [vouchNote, setVouchNote] = useState(''); const [error, setError] = useState(''); const [message, setMessage] = useState('')
  useEffect(() => { expertAPI.get(slug).then(setExpert).catch((e) => setError(getApiError(e))); communityAPI.listExpertComments(slug).then((data) => setComments(data.results || [])).catch((err) => setError(getApiError(err))) }, [slug])
  useEffect(() => { if (user) communityAPI.expertCommentEligibility(slug).then(setEligibility).catch((err) => setError(getApiError(err))) }, [slug, user])
  const comment = async (event) => { event.preventDefault(); if (!content.trim()) return; try { const item = await communityAPI.addExpertComment(slug, content); setComments((current) => [item, ...current]); setContent(''); setEligibility({ ...eligibility, can_comment: false, already_commented: true }) } catch (err) { setError(getApiError(err)) } }
  const vouch = async (event) => { event.preventDefault(); try { const result = await expertAPI.vouch(expert.id, relationship, vouchNote); setMessage(result.message); setRelationship(''); setVouchNote('') } catch (err) { setError(getApiError(err)) } }
  if (error && !expert) return <section className="page-section"><p className="error-message">{error}</p></section>
  if (!expert) return <section className="page-section"><p>Loading profile…</p></section>
  return <section className="page-section expert-profile-page">
    <Link to="/experts" className="text-link">← Expert directory</Link>
    <div className="profile-hero"><ExpertAvatar name={expert.name} image={expert.profile_image} large /><div className="profile-hero-copy"><span className="eyebrow">{expert.badge_display}</span><h1>{expert.name}</h1><p className="expert-role">{expert.profession_display}{expert.organization && ` at ${expert.organization}`}</p><p>{expert.bio || 'A verified professional on IN4.'}</p><div className="profile-stats"><span><strong>{expert.article_count}</strong> articles</span><span><strong>{expert.vouch_count}</strong> vouches</span>{expert.verified_at && <span><strong>Verified</strong>{new Date(expert.verified_at).toLocaleDateString()}</span>}</div></div></div>
    <div className="expert-info-grid"><div><span className="eyebrow">Areas of expertise</span><p>{expert.expertise_areas || 'This expert has not added specific areas yet.'}</p></div><div><span className="eyebrow">Practice details</span><p>{expert.location || 'Location not listed'}{expert.languages && ` · ${expert.languages}`}</p><p>{expert.consultation_methods || 'Consultation methods not listed.'}</p></div></div>
    {message && <p className="success-message">{message}</p>}{error && <p className="error-message">{error}</p>}
    <div className="section-heading"><h2>Articles by {expert.name}</h2></div><div className="card-grid">{expert.articles?.map((article) => <ArticleCard key={article.id} article={article} />)}</div>
    <section className="comments-section"><div className="section-heading"><h2>Profile comments</h2><span>{comments.length} shown</span></div>{user && eligibility?.can_comment && <form className="comment-form" onSubmit={comment}><textarea value={content} onChange={(event) => setContent(event.target.value)} placeholder="Share what you found useful" maxLength={1500} rows="4"/><button className="button">Post comment</button></form>}{!user && <p className="login-note">Log in after reading an article to comment on this profile.</p>}{comments.map((item) => <article className="comment" key={item.id}><div className="comment-heading"><strong>{item.author_name}</strong><time>{new Date(item.created_at).toLocaleDateString()}</time></div><p>{item.content}</p></article>)}</section>
    {expert.vouches?.length > 0 && <section className="expert-vouches"><div className="section-heading"><h2>Community vouches</h2><span>{expert.vouch_count} shared</span></div>{expert.vouches.map((vouchItem, index) => <article key={`${vouchItem.created_at}-${index}`}><strong>{vouchItem.name}</strong><span>{vouchItem.relationship_type}</span>{vouchItem.note && <p>{vouchItem.note}</p>}</article>)}</section>}
    {user && <form className="application-form" onSubmit={vouch}><h2>Vouch for this expert</h2><input required maxLength="80" value={relationship} onChange={(event) => setRelationship(event.target.value)} placeholder="Your relationship (for example, colleague)"/><textarea maxLength="500" value={vouchNote} onChange={(event) => setVouchNote(event.target.value)} placeholder="Optional note" rows="3"/><button className="button">Submit vouch</button></form>}
  </section>
}
