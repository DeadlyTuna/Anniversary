import { Component } from 'react'

// Stops one crashing component (e.g. WebGL unavailable) from blanking the whole page.
export default class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { err: null } }
  static getDerivedStateFromError(err) { return { err } }
  componentDidCatch(err, info) { console.error('[ErrorBoundary]', this.props.name || '', err, info) }
  render() {
    if (this.state.err) return this.props.fallback ?? null
    return this.props.children
  }
}
