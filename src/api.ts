import type { CompilerInputs, CompilerRunResult, LogLine } from './types'
import { ERROR_REMEDIES } from './types'

const API_BASE = import.meta.env.VITE_COMPILER_API_URL ?? ''

if (!API_BASE && import.meta.env.PROD) {
  console.warn('[compiler-ui] VITE_COMPILER_API_URL is not set. API calls will fail.')
}

// ─── Parse structured log lines from the API response ────────────────────────
//
// The compiler API streams newline-delimited JSON. Each line is a LogLine.
// This parser is tolerant: if a line is not valid JSON we emit it as INFO.

export function parseLogLines(raw: string): LogLine[] {
  return raw
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      try {
        const parsed = JSON.parse(l) as Partial<LogLine>
        const code = parsed.code ?? extractCode(parsed.message ?? '')
        return {
          timestamp: parsed.timestamp ?? new Date().toISOString(),
          level: parsed.level ?? 'INFO',
          message: parsed.message ?? l,
          code,
          remedy: code ? ERROR_REMEDIES[code] : undefined,
        }
      } catch {
        return {
          timestamp: new Date().toISOString(),
          level: 'INFO' as const,
          message: l,
        }
      }
    })
}

function extractCode(message: string): string | undefined {
  const match = message.match(/\bCOMP-\d{4}\b/)
  return match?.[0]
}

// ─── Main compile call ────────────────────────────────────────────────────────
//
// POST /compile
//   multipart/form-data with:
//     - input_map  (YAML text)
//     - signals    (YAML text)
//     - site       (YAML text)
//     - page_id    (string)
//     - recipe     (string)
//
// Response: application/json  →  CompilerRunResult
//
// If the API endpoint is not configured we return a mock result so the UI
// can be developed and demoed without a live backend.

export async function runCompile(inputs: CompilerInputs): Promise<CompilerRunResult> {
  if (!API_BASE) {
    return mockCompileResult(inputs)
  }

  const form = new FormData()
  form.append('input_map', new Blob([inputs.inputMapYaml], { type: 'text/yaml' }), 'input_map.yaml')
  form.append('signals', new Blob([inputs.signalsYaml], { type: 'text/yaml' }), 'signals.yaml')
  form.append('site', new Blob([inputs.siteYaml], { type: 'text/yaml' }), 'site.yaml')
  form.append('page_id', inputs.pageId)
  form.append('recipe', inputs.recipe)

  const res = await fetch(`${API_BASE}/compile`, {
    method: 'POST',
    body: form,
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`API ${res.status}: ${text}`)
  }

  return res.json() as Promise<CompilerRunResult>
}

// ─── Mock ─────────────────────────────────────────────────────────────────────

function mockCompileResult(inputs: CompilerInputs): CompilerRunResult {
  const runId = `run_${Date.now()}_mock`
  const now = new Date().toISOString()

  const logs: LogLine[] = [
    { timestamp: now, level: 'INFO',  message: `[mock] Compiler started — recipe: ${inputs.recipe}` },
    { timestamp: now, level: 'INFO',  message: `[mock] Loading input_map.yaml (${inputs.inputMapYaml.length} bytes)` },
    { timestamp: now, level: 'INFO',  message: `[mock] Loading signals.yaml (${inputs.signalsYaml.length} bytes)` },
    { timestamp: now, level: 'INFO',  message: `[mock] Loading site.yaml (${inputs.siteYaml.length} bytes)` },
    { timestamp: now, level: 'INFO',  message: `[mock] Resolved page_id: ${inputs.pageId || '(empty)'}` },
    { timestamp: now, level: 'WARN',  message: `[mock] COMP-1042 mergedValueMap: 2 signal refs unresolvable`, code: 'COMP-1042', remedy: ERROR_REMEDIES['COMP-1042'] },
    { timestamp: now, level: 'INFO',  message: '[mock] Rendering template artifacts…' },
    { timestamp: now, level: 'INFO',  message: '[mock] Artifact written: pages/authority/index.html' },
    { timestamp: now, level: 'INFO',  message: '[mock] Artifact written: assets/styles.css' },
    { timestamp: now, level: 'INFO',  message: '[mock] Artifact written: manifest.json' },
    { timestamp: now, level: 'INFO',  message: `[mock] Compile complete — run_id: ${runId}` },
  ]

  return {
    success: true,
    logs,
    manifest: {
      run_id: runId,
      site_id: 'site_mock_001',
      recipe: inputs.recipe,
      page_id: inputs.pageId || 'page_001',
      artifact_count: 3,
      duration_ms: 412,
      mergedValueMap: {
        page: {
          hero_headline: 'Build faster with authority',
          cta_label: 'Get started',
          signal_ref_unresolved: null,
        },
      },
      artifacts: [
        {
          path: 'pages/authority/index.html',
          size: 14_823,
          contentType: 'text/html',
          downloadUrl: '#mock-pages-authority-index',
        },
        {
          path: 'assets/styles.css',
          size: 3_201,
          contentType: 'text/css',
          downloadUrl: '#mock-assets-styles',
        },
        {
          path: 'manifest.json',
          size: 880,
          contentType: 'application/json',
          downloadUrl: '#mock-manifest',
        },
      ],
    },
  }
}
