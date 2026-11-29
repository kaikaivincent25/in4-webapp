import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() { return { hasError: true } }

  componentDidCatch(error) { console.error('IN4 render error', error) }

  retry = () => this.setState({ hasError: false })

  render() {
    if (!this.state.hasError) return this.props.children
    return <main className="page-section" role="alert"><div className="error-state"><div className="error-icon" aria-hidden="true">!</div><div><strong>Something went wrong</strong><p>We could not display this page. Try again without leaving this page.</p><button type="button" className="button button-small" onClick={this.retry}>Try again</button></div></div></main>
  }
}
