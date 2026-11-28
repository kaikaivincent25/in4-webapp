import { useState } from 'react'

export default function ExpertAvatar({ name, image, large = false }) {
  const [imageFailed, setImageFailed] = useState(false)
  const initial = name?.trim()?.slice(0, 1).toUpperCase() || '?'
  const className = `avatar${large ? ' avatar-large' : ''}${image && !imageFailed ? ' avatar-photo' : ''}`

  return <div className={className} aria-label={`${name || 'Expert'} profile picture`}>
    {image && !imageFailed ? <img src={image} alt={`${name || 'Expert'} profile`} onError={() => setImageFailed(true)} /> : initial}
  </div>
}
