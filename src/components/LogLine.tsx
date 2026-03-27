import type { LogLine as LogLineType } from '../types'

interface LogLineProps {
  line: LogLineType
  index: number
}

export function LogLineRow({ line, index }: LogLineProps) {
  const levelClass = {
    INFO:  'log-info',
    WARN:  'log-warn',
    ERROR: 'log-error',
    DEBUG: 'log-debug',
  }[line.level] ?? 'log-info'

  const ts = formatTimestamp(line.timestamp)

  return (
    <div className={`log-row ${levelClass}`} style={{ animationDelay: `${index * 18}ms` }}>
      <span className="log-ts">{ts}</span>
      <span className={`log-level-badge level-${line.level}`}>{line.level}</span>
      <span className="log-message">
        {line.code && <span className="log-code">{line.code}</span>}
        {line.message}
      </span>
      {line.remedy && (
        <div className="log-remedy">
          <span className="remedy-label">REMEDY</span>
          {line.remedy}
        </div>
      )}
    </div>
  )
}

function formatTimestamp(iso: string): string {
  try {
    const d = new Date(iso)
    const hh = String(d.getHours()).padStart(2, '0')
    const mm = String(d.getMinutes()).padStart(2, '0')
    const ss = String(d.getSeconds()).padStart(2, '0')
    const ms = String(d.getMilliseconds()).padStart(3, '0')
    return `${hh}:${mm}:${ss}.${ms}`
  } catch {
    return iso
  }
}
