# compiler-ui

A single-page React + TypeScript frontend for the page compiler REST API.  
Three screens: **Input Form → Run Log → Output Preview**.

---

## Stack

| Layer | Choice |
|---|---|
| Framework | React 18 + TypeScript |
| Build tool | Vite 5 |
| Styling | Plain CSS (no framework) |
| Fonts | IBM Plex Mono / IBM Plex Sans |
| Deploy | Cloudflare Pages or Vercel |

No backend. No auth layer. No database.

---

## Local Development

### 1. Clone & install

```bash
git clone https://github.com/YOUR_ORG/compiler-ui.git
cd compiler-ui
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Open `.env` and set `VITE_COMPILER_API_URL` to your compiler API base URL:

```env
VITE_COMPILER_API_URL=https://your-compiler-api.example.com
```

**Leave it blank to run in mock mode.** Mock mode returns a realistic fake
response so you can develop and demo the UI without a live backend.

### 3. Start dev server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

### 4. Build for production

```bash
npm run build
# Output written to dist/
```

---

## Screens

### Screen 1 — Input Form

- Upload or paste `input_map.yaml`, `signals.yaml`, `site.yaml`
  - Each field has **Upload** (drag-and-drop or file picker) and **Paste** modes
- Enter `page_id`
- Select a recipe from the dropdown:
  - `compile_authority`
  - `compile_vflp`
  - `compile_workshop`
  - `compile_thankyou`
  - `compile_video`
  - `compile_campaigns`
- Click **Run Compile** — navigates to the Run Log screen

### Screen 2 — Run Log

- Structured log lines: `timestamp | LEVEL | message`
- Color coding: INFO = white, WARN = yellow, ERROR = red
- `COMP-XXXX` error codes displayed inline with remedy text below
- Live stat bar: line count, warn count, error count, SUCCESS/FAILED badge
- Navigation: back to Input or forward to Output Preview

### Screen 3 — Output Preview

- **Manifest summary**: `run_id`, `site_id`, `recipe`, `page_id`, `artifact_count`, `duration_ms`
- **`mergedValueMap.page`**: shown as formatted JSON or flagged as `null`
- **Page preview**: iframe rendering `pages/authority/index.html`
- **Artifact list**: path, content-type, size, download link

---

## API Contract

The app calls one endpoint:

```
POST /compile
Content-Type: multipart/form-data

Fields:
  input_map   — YAML file (input_map.yaml)
  signals     — YAML file (signals.yaml)
  site        — YAML file (site.yaml)
  page_id     — string
  recipe      — string (one of the six recipe values)

Response: application/json → CompilerRunResult
```

### `CompilerRunResult` shape

```typescript
interface CompilerRunResult {
  success: boolean
  logs: LogLine[]
  manifest: CompilerManifest | null
}

interface LogLine {
  timestamp: string   // ISO 8601
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG'
  message: string
  code?: string       // e.g. 'COMP-1042'
  remedy?: string     // optional human-readable fix
}

interface CompilerManifest {
  run_id: string
  site_id: string
  recipe: string
  page_id: string
  artifact_count: number
  duration_ms: number
  mergedValueMap: {
    page: Record<string, unknown> | null
    [key: string]: unknown
  }
  artifacts: {
    path: string
    size: number          // bytes
    contentType: string
    downloadUrl: string
  }[]
}
```

The API base URL is set via `VITE_COMPILER_API_URL`. The app never
modifies or extends the API contract.

---

## Error Codes

| Code | Meaning | Remedy shown in UI |
|---|---|---|
| COMP-1001 | input_map.yaml missing `pages` key | Add top-level `pages` key |
| COMP-1002 | signals.yaml schema validation failure | Check `id` and `type` fields |
| COMP-1003 | site.yaml missing `site_id` | Set `site_id` at root level |
| COMP-1010 | `page_id` not found in input_map | Verify page_id matches pages[] entry |
| COMP-1020 | Recipe incompatible with page type | Check recipe-to-page-type mapping |
| COMP-1042 | mergedValueMap resolution failure | Check unresolvable signal refs |
| COMP-1050 | Template render error | Verify template referenced by recipe |
| COMP-1099 | Internal compiler error | Capture run_id, contact platform team |

---

## Deployment

### Vercel

1. Push to GitHub
2. Import the repo in [vercel.com](https://vercel.com)
3. Set the environment variable `VITE_COMPILER_API_URL` in project settings
4. Deploy — Vercel picks up `vercel.json` automatically

### Cloudflare Pages

1. Push to GitHub
2. Create a new Pages project, connect the repo
3. Set build command: `npm run build`
4. Set output directory: `dist`
5. Add environment variable `VITE_COMPILER_API_URL` in Pages settings
6. Deploy

---

## Project Structure

```
compiler-ui/
├── src/
│   ├── components/
│   │   ├── ArtifactList.tsx   — artifact table with download links
│   │   ├── FileUpload.tsx     — upload/paste widget per YAML file
│   │   └── LogLine.tsx        — single log row with level + remedy
│   ├── screens/
│   │   ├── InputForm.tsx      — Screen 1
│   │   ├── RunLog.tsx         — Screen 2
│   │   └── OutputPreview.tsx  — Screen 3
│   ├── api.ts                 — compile() call + mock fallback
│   ├── types.ts               — all TypeScript interfaces
│   ├── App.tsx                — shell, routing between screens
│   ├── main.tsx               — React entry point
│   └── index.css              — all styles (CSS variables, no framework)
├── .env.example
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── vercel.json
```

---

## What this app does NOT do

- No changes to the compiler API or its contracts
- No backend, server, or database
- No authentication
- No scope beyond the three specified screens
