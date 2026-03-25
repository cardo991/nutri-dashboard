import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Upload, Calendar, ChevronDown, Loader2 } from 'lucide-react'
import Layout from '../components/Layout'
import BodyMassChart from '../components/BodyMassChart'
import ScoreZChart from '../components/ScoreZChart'
import MeasurementsTable from '../components/MeasurementsTable'
import SomatotypeChart from '../components/SomatotypeChart'
import ClassificationsPanel from '../components/ClassificationsPanel'
import EvolutionChart from '../components/EvolutionChart'
import UploadPDFModal from '../components/UploadPDFModal'
import GoalSelector from '../components/GoalSelector'
import InsightsPanel from '../components/InsightsPanel'
import { patientsApi, measurementsApi } from '../api/client'
import { Patient, MeasurementRecord } from '../types'

export default function PatientPage() {
  const { id } = useParams<{ id: string }>()
  const [patient, setPatient] = useState<Patient | null>(null)
  const [measurements, setMeasurements] = useState<MeasurementRecord[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [showUpload, setShowUpload] = useState(false)
  const [showMeasSelect, setShowMeasSelect] = useState(false)
  const [goalKey, setGoalKey] = useState(0)

  const load = async () => {
    if (!id) return
    try {
      const [pRes, mRes] = await Promise.all([
        patientsApi.get(Number(id)),
        measurementsApi.getByPatient(Number(id)),
      ])
      setPatient(pRes.data)
      setMeasurements(mRes.data)
      if (mRes.data.length > 0) setSelectedId(mRes.data[mRes.data.length - 1].id)
    } catch {}
    setLoading(false)
  }

  useEffect(() => { load() }, [id])

  const selected = measurements.find(m => m.id === selectedId)

  if (loading) return (
    <Layout>
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-med-cyan animate-spin" />
      </div>
    </Layout>
  )

  if (!patient) return (
    <Layout>
      <div className="card text-center py-16">
        <p className="text-med-muted">Paciente no encontrado</p>
        <Link to="/" className="text-med-cyan text-sm mt-2 inline-block">← Volver</Link>
      </div>
    </Layout>
  )

  return (
    <Layout>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-4">
          <Link to="/" className="p-2 rounded-lg hover:bg-med-bg transition-colors text-med-muted">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-semibold text-med-text">{patient.name}</h1>
            <div className="flex items-center gap-2 mt-0.5">
              {patient.age && <span className="text-sm text-med-muted">{patient.age} años</span>}
              {patient.sex && <span className="text-xs bg-med-bg border border-med-border px-2 py-0.5 rounded-full text-med-muted">{patient.sex}</span>}
              {patient.activity_level && <span className="text-xs bg-med-bg border border-med-border px-2 py-0.5 rounded-full text-med-muted">{patient.activity_level}</span>}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {measurements.length > 1 && (
            <div className="relative">
              <button
                onClick={() => setShowMeasSelect(!showMeasSelect)}
                className="flex items-center gap-2 border border-med-border rounded-xl px-3 py-2 text-sm text-med-text hover:bg-med-bg transition-colors bg-white"
              >
                <Calendar className="w-4 h-4 text-med-muted" />
                <span>Medición #{selected?.measurement_number} — {selected?.measurement_date}</span>
                <ChevronDown className="w-3.5 h-3.5 text-med-muted" />
              </button>
              {showMeasSelect && (
                <div className="absolute right-0 top-full mt-1 w-64 bg-white border border-med-border rounded-xl shadow-lg z-20 py-1">
                  {[...measurements].reverse().map(m => (
                    <button
                      key={m.id}
                      onClick={() => { setSelectedId(m.id); setShowMeasSelect(false) }}
                      className={`w-full text-left px-4 py-2.5 text-sm hover:bg-med-bg transition-colors flex items-center justify-between ${m.id === selectedId ? 'text-med-cyan font-medium' : 'text-med-text'}`}
                    >
                      <span>#{m.measurement_number} — {m.measurement_date}</span>
                      {m.id === selectedId && <div className="w-1.5 h-1.5 rounded-full bg-med-cyan" />}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
          <button
            onClick={() => setShowUpload(true)}
            className="flex items-center gap-2 bg-med-cyan text-white px-4 py-2.5 rounded-xl text-sm font-medium hover:bg-med-cyan-dark transition-colors"
          >
            <Upload className="w-4 h-4" />Subir informe
          </button>
        </div>
      </div>

      {!selected ? (
        <div className="card text-center py-16">
          <Upload className="w-12 h-12 text-med-border mx-auto mb-4" />
          <p className="text-med-text font-medium">No hay informes aún</p>
          <p className="text-sm text-med-muted mt-1 mb-4">Subí el primer PDF de composición corporal</p>
          <button onClick={() => setShowUpload(true)} className="bg-med-cyan text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-med-cyan-dark transition-colors">
            Subir primer informe
          </button>
        </div>
      ) : (
        <>
          {/* Measurement info bar */}
          <div className="flex items-center gap-3 mb-6 px-4 py-3 bg-white border border-med-border rounded-xl">
            <div className="w-2 h-2 rounded-full bg-med-cyan" />
            <span className="text-sm text-med-muted">Medición</span>
            <span className="text-sm font-semibold text-med-text">#{selected.measurement_number}</span>
            <div className="w-px h-4 bg-med-border" />
            <Calendar className="w-3.5 h-3.5 text-med-muted" />
            <span className="text-sm text-med-text">{selected.measurement_date}</span>
            <span className="ml-auto text-xs text-med-muted">{measurements.length} medición{measurements.length !== 1 ? 'es' : ''} en total</span>
          </div>

          <div className="space-y-4">
            {/* Goal + Insights row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <GoalSelector
                patientId={patient.id}
                currentGoal={patient.goal}
                onUpdated={(g) => { setPatient(p => p ? { ...p, goal: g } : p); setGoalKey(k => k + 1) }}
              />
              <div className="lg:col-span-2">
                <InsightsPanel patientId={patient.id} goalSet={!!patient.goal} key={goalKey} />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <BodyMassChart measurement={selected} />
              <ScoreZChart measurement={selected} />
            </div>
            <ClassificationsPanel measurement={selected} />
            <MeasurementsTable measurement={selected} />
            <SomatotypeChart measurement={selected} />
            <EvolutionChart measurements={measurements} />
          </div>
        </>
      )}

      {showUpload && (
        <UploadPDFModal
          patientId={patient.id}
          patientName={patient.name}
          onClose={() => setShowUpload(false)}
          onSuccess={() => { setShowUpload(false); load() }}
        />
      )}
    </Layout>
  )
}
