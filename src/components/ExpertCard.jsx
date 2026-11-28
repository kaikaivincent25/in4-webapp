import { Link } from 'react-router-dom'
import VerifiedBadge from './VerifiedBadge'
import ExpertAvatar from './ExpertAvatar'

export default function ExpertCard({ expert }) {
  return <article className="card expert-card">
    <ExpertAvatar name={expert.name} image={expert.profile_image} />
    <div className="expert-card-content">
      <VerifiedBadge label={expert.badge_display || 'Verified expert'} />
      <h3><Link to={`/experts/${expert.slug}`}>{expert.name}</Link></h3>
      <p className="expert-role">{expert.profession_display}</p>
      <p>{expert.bio || 'A verified professional on IN4.'}</p>
      <div className="expert-card-details">
        {expert.expertise_areas && <span><strong>Expertise</strong>{expert.expertise_areas}</span>}
        {expert.organization && <span><strong>Organization</strong>{expert.organization}</span>}
        {expert.location && <span><strong>Location</strong>{expert.location}</span>}
        {expert.languages && <span><strong>Languages</strong>{expert.languages}</span>}
      </div>
      <div className="card-footer"><span>{expert.consultation_methods || 'Available on IN4'}</span><span>{expert.article_count} articles</span></div>
    </div>
  </article>
}
