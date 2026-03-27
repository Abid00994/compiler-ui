import { useState } from 'react'
import type { CompilerManifest } from '../types'
import { ArtifactList } from '../components/ArtifactList'

interface OutputPreviewProps {
  manifest: CompilerManifest
  onBack: () => void
  onNewRun: () => void
}

export function OutputPreview({ manifest, onBack, onNewRun }: OutputPreviewProps) {
  const [iframeError, setIframeError] = useState(false)

  const htmlArtifact = manifest.artifacts.find(
    (a) => a.contentType === 'text/html' && a.path.includes('index.html'),
  )

  const pageMap = manifest.mergedValueMap?.page

  return (
    <div className="screen output-screen">
      <header className="screen-header">
        <div className="screen-label">03 / OUTPUT</div>
        <h2 className="screen-title">Compile Result</h2>
        <p className="screen-subtitle">
          Run <code>{manifest.run_id}</code>
        </p>
      </header>

      {/* ── Manifest summary ──────────────────────────────────────── */}
      <section className="output-section">
        <h3 className="section-heading">Manifest</h3>
        <div className="manifest-grid">
          <ManifestCell label="run_id"         value={manifest.run_id} mono />
          <ManifestCell label="site_id"        value={manifest.site_id} mono />
          <ManifestCell label="recipe"         value={manifest.recipe} />
          <ManifestCell label="page_id"        value={manifest.page_id} />
          <ManifestCell label="artifact_count" value={String(manifest.artifact_count)} />
          <ManifestCell label="duration"       value={`${manifest.duration_ms} ms`} />
        </div>
      </section>

      {/* ── mergedValueMap.page ───────────────────────────────────── */}
      <section className="output-section">
        <h3 className="section-heading">
          mergedValueMap.page
          {pageMap === null ? (
            <span className="badge badge-null">null</span>
          ) : (
            <span className="badge badge-ok">{Object.keys(pageMap).length} keys</span>
          )}
        </h3>
        {pageMap === null ? (
          <p className="null-notice">
            <code>mergedValueMap.page</code> resolved to <code>null</code>. All page-level
            signals were unresolvable for this run.
          </p>
        ) : (
          <pre className="json-block">
            {JSON.stringify(pageMap, null, 2)}
          </pre>
        )}
      </section>

      {/* ── iFrame preview ────────────────────────────────────────── */}
      <section className="output-section">
        <h3 className="section-heading">
          Page Preview
          {htmlArtifact && (
            <span className="section-path">{htmlArtifact.path}</span>
          )}
        </h3>
        {htmlArtifact && !iframeError ? (
          <div className="iframe-wrapper">
            <iframe
              src={htmlArtifact.downloadUrl}
              title="Compiled page preview"
              className="output-iframe"
              sandbox="allow-scripts allow-same-origin"
              onError={() => setIframeError(true)}
            />
          </div>
        ) : (
          <div className="iframe-unavailable">
            {iframeError
              ? 'Could not load preview — the artifact URL may not be accessible from the browser.'
              : 'No HTML index artifact found in this run.'}
          </div>
        )}
      </section>

      {/* ── Artifacts ─────────────────────────────────────────────── */}
      <section className="output-section">
        <h3 className="section-heading">
          Artifacts
          <span className="badge badge-count">{manifest.artifact_count}</span>
        </h3>
        <ArtifactList artifacts={manifest.artifacts} />
      </section>

      <footer className="screen-footer">
        <button className="secondary-btn" onClick={onBack}>
          ← View Log
        </button>
        <button className="primary-btn" onClick={onNewRun}>
          + New Run
        </button>
      </footer>
    </div>
  )
}

// ─── Small helper ─────────────────────────────────────────────────────────────

function ManifestCell({
  label,
  value,
  mono,
}: {
  label: string
  value: string
  mono?: boolean
}) {
  return (
    <div className="manifest-cell">
      <span className="manifest-key">{label}</span>
      <span className={`manifest-val ${mono ? 'mono' : ''}`}>{value}</span>
    </div>
  )
}
