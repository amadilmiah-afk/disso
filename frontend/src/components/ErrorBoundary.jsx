import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="page">
        <div className="card error-boundary">
          <h2>Something went wrong</h2>
          <p>
            Try refreshing — if it keeps happening please open an issue on{' '}
            <a href="https://github.com/amadilmiah-afk/disso/issues" target="_blank" rel="noreferrer">
              GitHub
            </a>
            .
          </p>
          {this.state.error && (
            <pre className="error-detail">{this.state.error.message}</pre>
          )}
          <button className="btn-secondary" onClick={() => this.setState({ hasError: false, error: null })}>
            Try again
          </button>
        </div>
      </div>
    )
  }
}
