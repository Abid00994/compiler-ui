import { useRef, useState } from 'react'

interface FileUploadProps {
  label: string
  accept?: string
  value: string
  onChange: (text: string, filename?: string) => void
}

export function FileUpload({ label, accept = '.yaml,.yml', value, onChange }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [filename, setFilename] = useState<string | null>(null)
  const [mode, setMode] = useState<'drop' | 'paste'>('drop')

  const handleFile = (file: File) => {
    setFilename(file.name)
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      onChange(text, file.name)
    }
    reader.readAsText(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div className="file-upload-group">
      <div className="file-upload-header">
        <label className="field-label">{label}</label>
        <div className="mode-toggle">
          <button
            type="button"
            className={`mode-btn ${mode === 'drop' ? 'active' : ''}`}
            onClick={() => setMode('drop')}
          >
            Upload
          </button>
          <button
            type="button"
            className={`mode-btn ${mode === 'paste' ? 'active' : ''}`}
            onClick={() => setMode('paste')}
          >
            Paste
          </button>
        </div>
      </div>

      {mode === 'drop' ? (
        <div
          className={`drop-zone ${filename ? 'has-file' : ''}`}
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            style={{ display: 'none' }}
            onChange={handleInputChange}
          />
          {filename ? (
            <span className="drop-filename">
              <span className="drop-icon">✓</span> {filename}
            </span>
          ) : (
            <span className="drop-placeholder">
              Drop {label} here or click to browse
            </span>
          )}
        </div>
      ) : (
        <textarea
          className="yaml-paste"
          placeholder={`Paste ${label} content here…`}
          value={value}
          onChange={(e) => {
            setFilename(null)
            onChange(e.target.value)
          }}
          spellCheck={false}
        />
      )}
    </div>
  )
}
