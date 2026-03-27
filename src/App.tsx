import { useState } from 'react'
import type { CompilerInputs, CompilerRunResult, Screen } from './types'
import { runCompile } from './api'
import { InputForm }     from './screens/InputForm'
import { RunLog }        from './screens/RunLog'
import { OutputPreview } from './screens/OutputPreview'

const DEFAULT_INPUTS: CompilerInputs = {
  inputMapYaml: '',
  signalsYaml:  '',
  siteYaml:     '',
  pageId:       '',
  recipe:       'compile_authority',
}

export default function App() {
  const [screen,  setScreen]  = useState<Screen>('input')
  const [inputs,  setInputs]  = useState<CompilerInputs>(DEFAULT_INPUTS)
  const [result,  setResult]  = useState<CompilerRunResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState<string | null>(null)

  const patchInputs = (patch: Partial<CompilerInputs>) => {
    setInputs((prev) => ({ ...prev, ...patch }))
  }

  const handleRun = async () => {
    setError(null)
    setLoading(true)
    setScreen('log')

    try {
      const res = await runCompile(inputs)
      setResult(res)
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      setError(msg)
      setResult({
        success: false,
        logs: [
          {
            timestamp: new Date().toISOString(),
            level: 'ERROR',
            message: `Compile request failed: ${msg}`,
          },
        ],
        manifest: null,
      })
    } finally {
      setLoading(false)
    }
  }

  const handleNewRun = () => {
    setResult(null)
    setError(null)
    setScreen('input')
  }

  return (
    <div className="app">
      {/* ── Top bar ──────────────────────────────────────────────────── */}
      <div className="topbar">
        <div className="topbar-brand">
          <span className="brand-mark">◈</span>
          <span className="brand-name">compiler<span className="brand-accent">-ui</span></span>
        </div>
        <nav className="topbar-nav" aria-label="App steps">
          {(['input', 'log', 'output'] as Screen[]).map((s, i) => (
            <button
              key={s}
              className={`nav-step ${screen === s ? 'active' : ''} ${isStepReachable(s, result) ? '' : 'disabled'}`}
              onClick={() => {
                if (isStepReachable(s, result)) setScreen(s)
              }}
              aria-current={screen === s ? 'step' : undefined}
            >
              <span className="step-num">{String(i + 1).padStart(2, '0')}</span>
              <span className="step-label">{s.toUpperCase()}</span>
            </button>
          ))}
        </nav>
        <div className="topbar-spacer" />
      </div>

      {/* ── Error banner ─────────────────────────────────────────────── */}
      {error && (
        <div className="error-banner" role="alert">
          <span className="error-icon">✗</span>
          {error}
          <button className="error-dismiss" onClick={() => setError(null)} aria-label="Dismiss error">×</button>
        </div>
      )}

      {/* ── Screens ──────────────────────────────────────────────────── */}
      <main className="main-content">
        {screen === 'input' && (
          <InputForm
            inputs={inputs}
            onChange={patchInputs}
            onRun={handleRun}
            loading={loading}
          />
        )}
        {screen === 'log' && result && (
          <RunLog
            logs={result.logs}
            success={result.success}
            onBack={() => setScreen('input')}
            onViewOutput={() => setScreen('output')}
            hasOutput={result.manifest !== null}
          />
        )}
        {screen === 'log' && !result && loading && (
          <RunLog
            logs={[]}
            success={null}
            onBack={() => setScreen('input')}
            onViewOutput={() => setScreen('output')}
            hasOutput={false}
          />
        )}
        {screen === 'output' && result?.manifest && (
          <OutputPreview
            manifest={result.manifest}
            onBack={() => setScreen('log')}
            onNewRun={handleNewRun}
          />
        )}
      </main>
    </div>
  )
}

function isStepReachable(s: Screen, result: CompilerRunResult | null): boolean {
  if (s === 'input') return true
  if (s === 'log')    return result !== null
  if (s === 'output') return result?.manifest !== null
  return false
}
