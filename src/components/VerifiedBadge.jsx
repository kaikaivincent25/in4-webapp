import { BadgeCheck } from 'lucide-react'

export default function VerifiedBadge({ label = 'Verified' }) {
  return <span className="verified-badge" title={`${label} account`}><BadgeCheck size={15} strokeWidth={2.5} /><span>{label}</span></span>
}
