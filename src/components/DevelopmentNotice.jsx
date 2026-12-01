import { useEffect, useState } from 'react'

const ACCEPTANCE_KEY = 'in4-development-notice-accepted-v1'

export default function DevelopmentNotice({ children }) {
  const [status, setStatus] = useState(() => {
    try {
      return { accepted: window.localStorage.getItem(ACCEPTANCE_KEY) === 'true', storageError: '' }
    } catch {
      return {
        accepted: false,
        storageError: 'We could not verify a saved acknowledgement. Please enable browser storage to continue.',
      }
    }
  })
  const [confirmed, setConfirmed] = useState(false)
  const { accepted, storageError } = status

  useEffect(() => {
    if (accepted) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [accepted])

  const handleAccept = () => {
    if (!confirmed) return

    try {
      window.localStorage.setItem(ACCEPTANCE_KEY, 'true')
      setStatus({ accepted: true, storageError: '' })
    } catch {
      setStatus({
        accepted: false,
        storageError: 'Your acknowledgement could not be saved. Please enable browser storage and try again.',
      })
    }
  }

  return <>
    {!accepted && <div className="development-notice-backdrop">
      <section
        className="development-notice"
        role="dialog"
        aria-modal="true"
        aria-labelledby="development-notice-title"
        aria-describedby="development-notice-intro"
      >
        <span className="development-notice-eyebrow">Important information</span>
        <h1 id="development-notice-title">IN4 is still in development</h1>
        <p id="development-notice-intro" className="development-notice-intro">
          Please read and acknowledge these terms before using the application.
        </p>

        <div className="development-notice-copy">
          <h2>Development status</h2>
          <p>
            IN4 is a work in progress and is not yet ready for professional, business,
            or other mission-critical use. Features, content, and availability may
            change, be incomplete, or be interrupted without notice.
          </p>

          <h2>Information and professional advice</h2>
          <p>
            Content and responses shared through IN4 are provided for general
            informational and educational purposes only. They are not a substitute
            for advice from a qualified professional who understands your specific
            circumstances. Do not rely on this application alone when making
            professional, financial, legal, health, safety, or other important
            decisions. Verify information independently and consult an appropriately
            qualified professional where needed.
          </p>

          <h2>Use at your discretion</h2>
          <p>
            To the extent permitted by applicable law, IN4 is provided “as is” and
            “as available,” without a guarantee that its information is accurate,
            complete, current, secure, or uninterrupted. You are responsible for
            evaluating information and for decisions you make based on it.
          </p>

          <h2>Your acknowledgement</h2>
          <p>
            By accepting, you confirm that you understand the application is under
            development, is not ready for professional use, and that you have read
            and agree to these terms.
          </p>
        </div>

        <label className="development-notice-confirm">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(event) => setConfirmed(event.target.checked)}
            autoFocus
          />
          <span>I have read and understand this notice and agree to proceed.</span>
        </label>
        {storageError && <p className="development-notice-error" role="alert">{storageError}</p>}
        <button className="button development-notice-accept" type="button" disabled={!confirmed} onClick={handleAccept}>
          Accept and continue
        </button>
      </section>
    </div>}
    <div inert={!accepted}>
      {children}
    </div>
  </>
}
