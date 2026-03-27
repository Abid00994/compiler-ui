// ─── Recipe ──────────────────────────────────────────────────────────────────

export type Recipe =
  | 'compile_authority'
  | 'compile_vflp'
  | 'compile_workshop'
  | 'compile_thankyou'
  | 'compile_video'
  | 'compile_campaigns'

// ─── Input form state ────────────────────────────────────────────────────────

export interface CompilerInputs {
  inputMapYaml: string   // raw YAML text
  signalsYaml: string    // raw YAML text
  siteYaml: string       // raw YAML text
  pageId: string
  recipe: Recipe
}

// ─── Log lines ───────────────────────────────────────────────────────────────

export type LogLevel = 'INFO' | 'WARN' | 'ERROR' | 'DEBUG'

export interface LogLine {
  timestamp: string
  level: LogLevel
  message: string
  code?: string   // e.g. COMP-1042
  remedy?: string
}

// ─── Compiler API response ───────────────────────────────────────────────────

export interface Artifact {
  path: string
  size: number          // bytes
  contentType: string
  downloadUrl: string
}

export interface MergedValueMapPage {
  [key: string]: unknown
}

export interface CompilerManifest {
  run_id: string
  site_id: string
  recipe: Recipe
  page_id: string
  artifact_count: number
  duration_ms: number
  mergedValueMap: {
    page: MergedValueMapPage | null
    [key: string]: unknown
  }
  artifacts: Artifact[]
}

export interface CompilerRunResult {
  success: boolean
  logs: LogLine[]
  manifest: CompilerManifest | null
}

// ─── App screen ──────────────────────────────────────────────────────────────

export type Screen = 'input' | 'log' | 'output'

// ─── Error codes & remedies ──────────────────────────────────────────────────

export const ERROR_REMEDIES: Record<string, string> = {
  'COMP-1001': 'input_map.yaml is missing required field: "pages". Add a top-level pages key.',
  'COMP-1002': 'signals.yaml failed schema validation. Check that all signal entries have id and type fields.',
  'COMP-1003': 'site.yaml is missing site_id. Ensure site_id is set at the root level.',
  'COMP-1010': 'page_id not found in input_map. Verify the page_id matches an entry in pages[].',
  'COMP-1020': 'Recipe not compatible with supplied page type. Check recipe-to-page-type mapping in docs.',
  'COMP-1042': 'mergedValueMap resolution failed. One or more signal references are unresolvable.',
  'COMP-1050': 'Artifact generation error. The template referenced by the recipe could not be rendered.',
  'COMP-1099': 'Internal compiler error. Capture the run_id and contact the platform team.',
}
