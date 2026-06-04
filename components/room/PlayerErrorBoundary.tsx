'use client'

import { Component, type ReactNode } from 'react'

interface Props { children: ReactNode }
interface State { error: string | null }

export class PlayerErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(e: Error): State {
    return { error: e.message }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="w-full aspect-video bg-black flex items-center justify-center text-muted-foreground text-sm flex-col gap-2">
          <p>Player error</p>
          <button className="underline text-xs" onClick={() => this.setState({ error: null })}>
            Reload player
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
