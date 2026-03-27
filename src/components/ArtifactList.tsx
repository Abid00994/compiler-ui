import type { Artifact } from '../types'

interface ArtifactListProps {
  artifacts: Artifact[]
}

const ICON: Record<string, string> = {
  'text/html':        '⬡',
  'text/css':         '◈',
  'application/json': '◎',
  'image/png':        '▣',
  'image/svg+xml':    '◇',
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function ArtifactList({ artifacts }: ArtifactListProps) {
  if (artifacts.length === 0) {
    return <p className="empty-state">No artifacts in this run.</p>
  }

  return (
    <ul className="artifact-list">
      {artifacts.map((art, i) => (
        <li key={i} className="artifact-row">
          <span className="artifact-icon">{ICON[art.contentType] ?? '◌'}</span>
          <span className="artifact-path">{art.path}</span>
          <span className="artifact-meta">
            <span className="artifact-type">{art.contentType}</span>
            <span className="artifact-size">{formatBytes(art.size)}</span>
          </span>
          <a
            className="artifact-download"
            href={art.downloadUrl}
            download
            target="_blank"
            rel="noreferrer"
          >
            ↓
          </a>
        </li>
      ))}
    </ul>
  )
}
