import { useState, useRef } from 'react'
import { X, Upload, FileText, Loader2 } from 'lucide-react'
import { measurementsApi } from '../api/client'

interface Props {
  patientId: number
  patientName: string
  onClose: () => void
  onSuccess: () => void
}

export default function UploadPDFModal({ patientId, patientName, onClose, onSuccess }: Props) {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = (f: File) => {
    if (!f.name.toLowerCase().endsWith('.pdf')) { setError('El archivo debe ser un PDF.'); return }
    setFile(f); setError(null)
  }

  const handleUpload = async () => {
    if (!file) return
    setLoading(true); setError(null)
    try {
      await measurementsApi.upload(patientId, file)
      onSuccess()
    } catch (e: any) {
      setError(e.response?.data?.detail || 'Error al procesar el PDF. Verificá el formato.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md border border-med-border">
        <div className="flex items-center justify-between p-5 border-b border-med-border">
          <div>
            <h2 className="font-semibold text-med-text">Subir informe</h2>
            <p className="text-xs text-med-muted mt-0.5">{patientName}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-med-bg transition-colors">
            <X className="w-4 h-4 text-med-muted" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div
            onClick={() => inputRef.current?.click()}
            onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f) }}
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
              dragging ? 'border-med-cyan bg-med-cyan-light' : 'border-med-border hover:border-med-cyan hover:bg-med-cyan-light/30'
            }`}
          >
            {file ? (
              <div className="flex flex-col items-center gap-2">
                <FileText className="w-10 h-10 text-med-cyan" />
                <p className="text-sm font-medium text-med-text">{file.name}</p>
                <p className="text-xs text-med-muted">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <Upload className="w-10 h-10 text-med-muted" />
                <p className="text-sm font-medium text-med-text">Arrastrá el PDF aquí</p>
                <p className="text-xs text-med-muted">o hacé click para seleccionar</p>
              </div>
            )}
          </div>

          <input ref={inputRef} type="file" accept=".pdf" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />

          {error && <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700">{error}</div>}

          <p className="text-xs text-med-muted text-center">
            Compatible con: Informe de Composición Corporal (Luciana Nutrición)
          </p>
        </div>

        <div className="flex gap-3 p-5 pt-0">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl border border-med-border text-sm text-med-muted hover:bg-med-bg transition-colors">
            Cancelar
          </button>
          <button
            onClick={handleUpload}
            disabled={!file || loading}
            className="flex-1 py-2.5 rounded-xl bg-med-cyan text-white text-sm font-medium hover:bg-med-cyan-dark transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" />Procesando...</> : <><Upload className="w-4 h-4" />Subir informe</>}
          </button>
        </div>
      </div>
    </div>
  )
}
