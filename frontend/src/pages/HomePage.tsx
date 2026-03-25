import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Upload, ChevronRight, User, Trash2, Loader2, Activity } from 'lucide-react'
import Layout from '../components/Layout'
import UploadPDFModal from '../components/UploadPDFModal'
import { patientsApi, measurementsApi } from '../api/client'
import { Patient, MeasurementRecord } from '../types'

export default function HomePage() {
  const [patients, setPatients] = useState<Patient[]>([])
  const [lastMeasurements, setLastMeasurements] = useState<Record<number, MeasurementRecord>>({})
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const [creating, setCreating] = useState(false)
  const [uploadFor, setUploadFor] = useState<Patient | null>(null)
  const navigate = useNavigate()

  const load = async () => {
    try {
      const res = await patientsApi.list()
      setPatients(res.data)
      const measMap: Record<number, MeasurementRecord> = {}
      await Promise.all(res.data.map(async (p: Patient) => {
        try {
          const mRes = await measurementsApi.getByPatient(p.id)
          const meas: MeasurementRecord[] = mRes.data
          if (meas.length > 0) measMap[p.id] = meas[meas.length - 1]
        } catch {}
      }))
      setLastMeasurements(measMap)
    } catch {}
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleCreate = async () => {
    if (!newName.trim()) return
    setCreating(true)
    try {
      const res = await patientsApi.create({ name: newName.trim() })
      setPatients(prev => [res.data, ...prev])
      setNewName(''); setShowCreate(false)
      setUploadFor(res.data)
    } catch {}
    setCreating(false)
  }

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation()
    if (!confirm('¿Eliminar este paciente y todas sus mediciones?')) return
    await patientsApi.delete(id)
    setPatients(prev => prev.filter(p => p.id !== id))
  }

  return (
    <Layout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-med-text">Pacientes</h1>
          <p className="text-sm text-med-muted mt-1">{patients.length} pacientes registrados</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 bg-med-cyan text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-med-cyan-dark transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" />Nuevo paciente
        </button>
      </div>

      {showCreate && (
        <div className="card mb-4 border-med-cyan/30 bg-med-cyan-light/20">
          <p className="text-sm font-medium text-med-text mb-3">Nuevo paciente</p>
          <div className="flex gap-3">
            <input
              autoFocus
              value={newName}
              onChange={e => setNewName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCreate()}
              placeholder="Nombre completo..."
              className="flex-1 border border-med-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-med-cyan/30 focus:border-med-cyan"
            />
            <button onClick={handleCreate} disabled={creating || !newName.trim()} className="bg-med-cyan text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-med-cyan-dark disabled:opacity-50 flex items-center gap-2">
              {creating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Crear'}
            </button>
            <button onClick={() => setShowCreate(false)} className="px-3 py-2 rounded-lg border border-med-border text-sm text-med-muted hover:bg-med-bg">Cancelar</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <Loader2 className="w-6 h-6 text-med-cyan animate-spin" />
        </div>
      ) : patients.length === 0 ? (
        <div className="card text-center py-16">
          <Activity className="w-12 h-12 text-med-border mx-auto mb-4" />
          <p className="text-med-text font-medium">No hay pacientes aún</p>
          <p className="text-sm text-med-muted mt-1">Creá el primer paciente para comenzar</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {patients.map(patient => {
            const lastM = lastMeasurements[patient.id]
            return (
              <div
                key={patient.id}
                onClick={() => navigate(`/patient/${patient.id}`)}
                className="card cursor-pointer hover:shadow-card-hover hover:border-med-cyan/30 transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-med-cyan-light flex items-center justify-center">
                      <User className="w-5 h-5 text-med-cyan" />
                    </div>
                    <div>
                      <p className="font-semibold text-med-text text-sm">{patient.name}</p>
                      <p className="text-xs text-med-muted">
                        {[patient.age ? `${patient.age} años` : '', patient.sex].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                  </div>
                  <button onClick={e => handleDelete(e, patient.id)} className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg hover:bg-red-50 text-red-400 transition-all">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {lastM ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-med-muted">Última medición</span>
                      <span className="text-med-text font-medium">#{lastM.measurement_number} — {lastM.measurement_date}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { label: 'Peso',      value: `${lastM.data.basic_measurements?.peso?.value?.toFixed(1)} kg` },
                        { label: 'Muscular',  value: `${lastM.data.body_masses?.muscular?.percentage?.toFixed(0)}%` },
                        { label: 'Adiposa',   value: `${lastM.data.body_masses?.adiposa?.percentage?.toFixed(0)}%` },
                      ].map(item => (
                        <div key={item.label} className="bg-med-bg rounded-lg p-2 text-center">
                          <p className="text-xs text-med-muted">{item.label}</p>
                          <p className="text-sm font-semibold text-med-text">{item.value}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={e => { e.stopPropagation(); setUploadFor(patient) }}
                    className="border-2 border-dashed border-med-border rounded-lg p-4 text-center hover:border-med-cyan hover:bg-med-cyan-light/20 transition-all cursor-pointer"
                  >
                    <Upload className="w-5 h-5 text-med-muted mx-auto mb-1" />
                    <p className="text-xs text-med-muted">Subir primer informe</p>
                  </div>
                )}

                <div className="flex items-center justify-between mt-3 pt-3 border-t border-med-border">
                  <button
                    onClick={e => { e.stopPropagation(); setUploadFor(patient) }}
                    className="text-xs text-med-cyan hover:text-med-cyan-dark flex items-center gap-1 transition-colors"
                  >
                    <Upload className="w-3 h-3" />Subir PDF
                  </button>
                  <div className="flex items-center gap-1 text-xs text-med-muted group-hover:text-med-cyan transition-colors">
                    Ver dashboard <ChevronRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {uploadFor && (
        <UploadPDFModal
          patientId={uploadFor.id}
          patientName={uploadFor.name}
          onClose={() => setUploadFor(null)}
          onSuccess={() => { setUploadFor(null); load() }}
        />
      )}
    </Layout>
  )
}
