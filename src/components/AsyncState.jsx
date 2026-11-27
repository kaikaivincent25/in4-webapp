export function LoadingState({ label = 'Loading your IN4 experience' }) {
  return <div className="loading-state" role="status" aria-live="polite"><span className="loading-orbit" aria-hidden="true"><span /></span><div><strong>{label}</strong><small>Just a moment...</small></div></div>
}

export function ErrorState({ message, onRetry }) {
  return <div className="error-state" role="alert"><div className="error-icon" aria-hidden="true">!</div><div><strong>We couldn't load this right now</strong><p>{message || 'Please check your connection and try again.'}</p>{onRetry && <button type="button" className="button button-small" onClick={onRetry}>Try again</button>}</div></div>
}
