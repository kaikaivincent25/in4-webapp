import { Link } from 'react-router-dom'
import VerifiedBadge from './VerifiedBadge'

export default function ExpertCard({ expert }) { return <article className="card expert-card"><div className="avatar">{expert.name?.slice(0, 1).toUpperCase()}</div><div><VerifiedBadge label={expert.badge_display || 'Verified expert'} /><h3><Link to={`/experts/${expert.slug}`}>{expert.name}</Link></h3><p className="expert-role">{expert.profession_display}</p><p>{expert.bio || 'A verified professional on IN4.'}</p><div className="card-footer"><span>{expert.organization || expert.location || 'Available on IN4'}</span><span>{expert.article_count} articles</span></div></div></article> }
