import { useState } from 'react'

export default function ExpertAvatar({ name, image, large = false, className = '' }) {
  const [imageFailed, setImageFailed] = useState(false)
  const initial = name?.trim()?.slice(0, 1).toUpperCase() || '?'
  const avatarClassName = `avatar${large ? ' avatar-large' : ''}${image && !imageFailed ? ' avatar-photo' : ''}${className ? ` ${className}` : ''}`

  return <div className={avatarClassName} aria-label={`${name || 'Expert'} profile picture`}>
    {image && !imageFailed ? <img src={image} alt={`${name || 'Expert'} profile`} onError={() => setImageFailed(true)} /> : initial}
  </div>
}
