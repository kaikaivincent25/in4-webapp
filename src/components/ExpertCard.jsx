import { ArrowUpRight, BookOpen, Languages, MapPin, Video } from 'lucide-react'
import { Link } from 'react-router-dom'
import VerifiedBadge from './VerifiedBadge'
import ExpertAvatar from './ExpertAvatar'

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    month: 'short',
    year: 'numeric',
  })
}

export default function ExpertCard({ expert }) {
  return <article className="card expert-card">
    <div className="expert-card-top">
      <ExpertAvatar name={expert.name} image={expert.profile_image} />
      <div className="expert-card-heading">
        <VerifiedBadge label={expert.badge_display || 'Verified expert'} />
        <h3><Link to={`/experts/${expert.slug}`}>{expert.name}</Link></h3>
        <p className="expert-role">{expert.profession_display}{expert.organization && ` · ${expert.organization}`}</p>
      </div>
    </div>
    <div className="expert-card-content">
      <p className="expert-card-bio">{expert.bio || 'A verified professional on IN4.'}</p>
      {expert.expertise_areas && <div className="expert-card-expertise">
        <span className="expert-detail-label">Areas of expertise</span>
        <p>{expert.expertise_areas}</p>
      </div>}
      <div className="expert-card-details">
        {expert.location && <span><MapPin size={15} aria-hidden="true" /><span>{expert.location}</span></span>}
        {expert.languages && <span><Languages size={15} aria-hidden="true" /><span>{expert.languages}</span></span>}
        {expert.consultation_methods && <span><Video size={15} aria-hidden="true" /><span>{expert.consultation_methods}</span></span>}
      </div>
      <div className="expert-card-footer">
        <span><BookOpen size={15} aria-hidden="true" />{expert.article_count} {expert.article_count === 1 ? 'article' : 'articles'}</span>
        {expert.verified_at && <span>Verified {formatDate(expert.verified_at)}</span>}
      </div>
      <Link className="expert-card-link" to={`/experts/${expert.slug}`}>View full profile <ArrowUpRight size={16} aria-hidden="true" /></Link>
    </div>
  </article>
}
