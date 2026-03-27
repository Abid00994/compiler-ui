import { useEffect, useRef } from 'react'
import type { LogLine } from '../types'
import { LogLineRow } from '../components/LogLine'

interface RunLogProps {
  logs: LogLine[]
  success: boolean | null
  onBack: () => void
  onViewOutput: () => void
  hasOutput: boolean
}

export function RunLog({ logs, success, onBack, onViewOutput, hasOutput }: RunLogProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [logs])

  const errorCount = logs.filter((l) => l.level === 'ERROR').length
  const warnCount  = logs.filter((l) => l.level === 'WARN').length

  return (
    <div className="screen log-screen">
      <header className="screen-header">
        <div className="screen-label">02 / RUN LOG</div>
        <div className="log-header-row">
          <h2 className="screen-title">Compile Output</h2>
          <div className="log-stats">
            <span className="stat stat-lines">{logs.length} lines</span>
            {warnCount  > 0 && <span className="stat stat-warn">{warnCount}W</span>}
            {errorCount > 0 && <span className="stat stat-error">{errorCount}E</span>}
            {success !== null && (
              <span className={`stat stat-status ${success ? 'stat-ok' : 'stat-fail'}`}>
                {success ? '✓ SUCCESS' : '✗ FAILED'}
              </span>
            )}
          </div>
        </div>
      </header>

      <div className="log-container">
        <div className="log-gutter" aria-hidden>
          {logs.map((_, i) => (
            <span key={i} className="gutter-line">{String(i + 1).padStart(3, ' ')}</span>
          ))}
        </div>
        <div className="log-body" role="log" aria-live="polite" aria-label="Compiler log output">
          {logs.length === 0 && (
            <div className="log-empty">Waiting for compiler output…</div>
          )}
          {logs.map((line, i) => (
            <LogLineRow key={i} line={line} index={i} />
          ))}
          <div ref={bottomRef} />
        </div>
      </div>

      <footer className="screen-footer">
        <button className="secondary-btn" onClick={onBack}>
          ← Back to Input
        </button>
        {hasOutput && (
          <button className="primary-btn" onClick={onViewOutput}>
            View Output Preview →
          </button>
        )}
      </footer>
    </div>
  )
}
