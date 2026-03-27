import type { CompilerInputs, Recipe } from '../types'
import { FileUpload } from '../components/FileUpload'

const RECIPES: { value: Recipe; label: string }[] = [
  { value: 'compile_authority',  label: 'compile_authority' },
  { value: 'compile_vflp',       label: 'compile_vflp' },
  { value: 'compile_workshop',   label: 'compile_workshop' },
  { value: 'compile_thankyou',   label: 'compile_thankyou' },
  { value: 'compile_video',      label: 'compile_video' },
  { value: 'compile_campaigns',  label: 'compile_campaigns' },
]

interface InputFormProps {
  inputs: CompilerInputs
  onChange: (patch: Partial<CompilerInputs>) => void
  onRun: () => void
  loading: boolean
}

export function InputForm({ inputs, onChange, onRun, loading }: InputFormProps) {
  const isReady =
    inputs.inputMapYaml.trim() !== '' &&
    inputs.signalsYaml.trim()  !== '' &&
    inputs.siteYaml.trim()     !== '' &&
    inputs.pageId.trim()       !== ''

  return (
    <div className="screen input-screen">
      <header className="screen-header">
        <div className="screen-label">01 / INPUT</div>
        <h2 className="screen-title">Configure Compile Run</h2>
        <p className="screen-subtitle">
          Supply your YAML manifests, set a page ID, and choose a recipe to execute.
        </p>
      </header>

      <div className="form-grid">
        <div className="form-col">
          <FileUpload
            label="input_map.yaml"
            value={inputs.inputMapYaml}
            onChange={(text) => onChange({ inputMapYaml: text })}
          />
          <FileUpload
            label="signals.yaml"
            value={inputs.signalsYaml}
            onChange={(text) => onChange({ signalsYaml: text })}
          />
          <FileUpload
            label="site.yaml"
            value={inputs.siteYaml}
            onChange={(text) => onChange({ siteYaml: text })}
          />
        </div>

        <div className="form-col form-col-right">
          <div className="field-group">
            <label className="field-label" htmlFor="page-id">
              page_id
            </label>
            <input
              id="page-id"
              className="text-input"
              type="text"
              placeholder="e.g. authority_001"
              value={inputs.pageId}
              onChange={(e) => onChange({ pageId: e.target.value })}
              spellCheck={false}
            />
            <p className="field-hint">
              Must match an entry in <code>input_map.yaml → pages[]</code>
            </p>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="recipe">
              Recipe
            </label>
            <div className="select-wrapper">
              <select
                id="recipe"
                className="select-input"
                value={inputs.recipe}
                onChange={(e) => onChange({ recipe: e.target.value as Recipe })}
              >
                {RECIPES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
              <span className="select-arrow">▾</span>
            </div>
          </div>

          <div className="run-section">
            {!isReady && (
              <p className="run-hint">
                All three YAML files and page_id are required before running.
              </p>
            )}
            <button
              className={`run-btn ${loading ? 'loading' : ''}`}
              onClick={onRun}
              disabled={!isReady || loading}
            >
              {loading ? (
                <>
                  <span className="spinner" />
                  Compiling…
                </>
              ) : (
                <>
                  <span className="run-icon">▶</span>
                  Run Compile
                </>
              )}
            </button>
          </div>

          <div className="api-notice">
            <span className="api-notice-label">API</span>
            {import.meta.env.VITE_COMPILER_API_URL ? (
              <span className="api-url">{import.meta.env.VITE_COMPILER_API_URL}</span>
            ) : (
              <span className="api-mock">
                Running in mock mode — set{' '}
                <code>VITE_COMPILER_API_URL</code> in <code>.env</code> to connect
                a live compiler.
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
