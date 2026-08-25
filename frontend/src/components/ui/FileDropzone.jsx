import { useRef, useState } from 'react';
import { Upload, FileText, X } from 'lucide-react';

// Auth Redesign Batch F0 (02-universal-design-system.md §8 — "File / document
// upload"). Dashed-border shell (deliberately distinct from the solid field
// style elsewhere) so it reads as a drop target, not a text field. Shows
// filename + thumbnail once populated, inline remove.
export default function FileDropzone({ label, file, onSelect, onRemove, accept, error }) {
  const inputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped) onSelect?.(dropped);
  };

  return (
    <div className="w-full space-y-1.5">
      {label && <label className="block text-xs font-medium text-[var(--text-secondary)]">{label}</label>}

      {file ? (
        <div className="flex items-center gap-3 rounded-[var(--radius-comfortable)] bg-[var(--surface-3)] p-3 [box-shadow:var(--shadow-field)]">
          {file.thumbnailUrl ? (
            <img src={file.thumbnailUrl} alt="" className="h-10 w-10 rounded-[var(--radius-default)] object-cover" />
          ) : (
            <FileText className="h-8 w-8 text-[var(--main)]" aria-hidden="true" />
          )}
          <span className="flex-1 truncate text-sm text-[var(--text-primary)]">{file.name}</span>
          <button
            type="button"
            aria-label="Remove file"
            onClick={onRemove}
            className="text-[var(--text-muted)] hover:text-[var(--red-450)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
          onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`flex min-h-[96px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[var(--radius-comfortable)]
            border border-dashed p-4 text-center transition-colors duration-[var(--duration-fast)]
            ${dragActive ? 'border-[var(--main)] bg-[var(--main-tint)]' : 'border-[var(--border)] bg-[var(--surface-3)]'}
            ${error ? 'border-[var(--red-450)]' : ''}`}
        >
          <Upload className="h-5 w-5 text-[var(--text-muted)]" aria-hidden="true" />
          <span className="text-xs text-[var(--text-secondary)]">Tap to upload or drag a file here</span>
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            className="hidden"
            onChange={(e) => e.target.files?.[0] && onSelect?.(e.target.files[0])}
          />
        </div>
      )}
      {error && <p className="text-xs text-[var(--red-450)]">{error}</p>}
    </div>
  );
}
