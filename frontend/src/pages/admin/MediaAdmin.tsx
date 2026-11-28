import { useCallback, useEffect, useRef, useState } from 'react';
import { Copy, Image as ImageIcon, Trash2, Upload } from 'lucide-react';
import { adminDelete, adminGet } from './api';
import { Spinner } from '../../components/ui';

interface MediaRow {
  id: number;
  filename: string;
  path: string;
  mime: string;
  size: number;
  created_at: string;
}

export default function MediaAdmin() {
  const [rows, setRows] = useState<MediaRow[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    adminGet<{ items: MediaRow[] }>('/api/media/admin').then((r) => setRows(r.items)).catch((e) => setError(String(e)));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    setError('');
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append('file', file);
        await fetch('/api/media/admin/upload', { method: 'POST', credentials: 'include', body: fd });
      }
      load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const copy = (path: string) => {
    navigator.clipboard?.writeText(path).then(() => {
      setCopied(path);
      setTimeout(() => setCopied(''), 1500);
    });
  };

  const remove = async (id: number) => {
    if (!window.confirm('Delete this file?')) return;
    await adminDelete(`/api/media/admin/${id}`).catch((e) => setError(String(e)));
    load();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-2xl font-bold">Media Library</h1>
        <label className="focus-ring ml-auto inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-contrast shadow-mat-1 transition-transform hover:-translate-y-0.5">
          <Upload size={15} aria-hidden /> {busy ? 'Uploading…' : 'Upload files'}
          <input ref={inputRef} type="file" multiple className="sr-only" onChange={(e) => upload(e.target.files)} accept="image/*,.pdf,.xlsx,.xls,.csv,.pbit,.pbix,.zip,.docx,.pptx" />
        </label>
      </div>
      <p className="mt-2 text-sm text-ink-muted">Images, PDFs, Excel/Power BI templates and archives. Click a path to copy it for use in products/resources.</p>
      {copied && <p className="mt-3 rounded-mat bg-accent/10 px-4 py-2 text-sm font-medium text-accent" role="status">Copied: {copied}</p>}
      {error && <p className="mt-3 rounded-mat bg-red-50 px-4 py-2 text-sm font-medium text-red-600 dark:bg-red-950" role="alert">{error}</p>}
      <div className="mt-5">
        {!rows ? <Spinner /> : rows.length === 0 ? (
          <div className="rounded-mat border border-dashed border-line bg-surface-raised p-10 text-center text-ink-muted">No files yet — upload some.</div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {rows.map((m) => (
              <div key={m.id} className="overflow-hidden rounded-mat border border-line bg-surface-raised shadow-mat-1">
                {m.mime.startsWith('image/') ? (
                  <img src={m.path} alt={m.filename} className="h-36 w-full object-cover" loading="lazy" />
                ) : (
                  <div className="flex h-36 items-center justify-center bg-surface-sunken text-ink-faint"><ImageIcon size={32} aria-hidden /></div>
                )}
                <div className="p-3">
                  <p className="truncate text-sm font-semibold" title={m.filename}>{m.filename}</p>
                  <p className="mt-0.5 text-xs text-ink-faint">{(m.size / 1024).toFixed(0)} KB · {new Date(m.created_at).toLocaleDateString()}</p>
                  <div className="mt-2 flex gap-1">
                    <button type="button" onClick={() => copy(m.path)} className="focus-ring flex h-8 flex-1 items-center justify-center gap-1 rounded-full bg-surface-sunken text-xs font-semibold hover:text-primary">
                      <Copy size={12} /> {copied === m.path ? 'Copied!' : 'Copy path'}
                    </button>
                    <button type="button" onClick={() => remove(m.id)} aria-label={`Delete ${m.filename}`} className="focus-ring flex h-8 w-8 items-center justify-center rounded-full text-ink-faint hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
