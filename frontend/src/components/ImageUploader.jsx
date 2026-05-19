import { useRef, useState } from 'react'

const ACCEPTED = 'image/jpeg,image/png,image/webp,image/heic,image/heif'
const MAX_FILES = 6

export default function ImageUploader({ files, onChange, minFiles = 3 }) {
  const inputRef = useRef(null)
  const [dragOver, setDragOver] = useState(false)

  function addFiles(list) {
    const incoming = Array.from(list).filter((f) => f.type.startsWith('image/'))
    const combined = [...files, ...incoming].slice(0, MAX_FILES)
    onChange(combined)
  }

  function removeAt(idx) {
    const next = files.slice()
    next.splice(idx, 1)
    onChange(next)
  }

  function onDrop(e) {
    e.preventDefault()
    setDragOver(false)
    if (e.dataTransfer.files) addFiles(e.dataTransfer.files)
  }

  return (
    <div className="uploader">
      <div
        className={`dropzone${dragOver ? ' drag-over' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click()
        }}
      >
        <p>
          <strong>Drop photos here</strong> or click to choose
        </p>
        <p className="dropzone-hint">
          {minFiles}–{MAX_FILES} photos: front, back, corners, and the grading label.
          Max 10 MB each.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          multiple
          hidden
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files)
            e.target.value = ''
          }}
        />
      </div>

      {files.length > 0 && (
        <ul className="thumb-grid">
          {files.map((f, idx) => (
            <li key={`${f.name}-${idx}`} className="thumb">
              <img src={URL.createObjectURL(f)} alt={`Evidence ${idx + 1}`} />
              <button
                type="button"
                className="thumb-remove"
                onClick={() => removeAt(idx)}
                aria-label={`Remove photo ${idx + 1}`}
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="file-count">
        {files.length}/{MAX_FILES} photos attached
        {files.length < minFiles && (
          <span className="text-warn"> — need at least {minFiles}</span>
        )}
      </p>
    </div>
  )
}
