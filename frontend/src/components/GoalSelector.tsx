import { useState } from 'react'
import { Target, ChevronDown, Check } from 'lucide-react'
import clsx from 'clsx'
import { patientsApi } from '../api/client'

const GOALS = [
  { value: "Bajar grasa corporal",       emoji: "🔥", desc: "Reducir el porcentaje de tejido adiposo" },
  { value: "Ganar masa muscular",        emoji: "💪", desc: "Aumentar el tejido muscular y la fuerza" },
  { value: "Mejorar composición corporal", emoji: "⚖️", desc: "Bajar grasa y ganar músculo simultáneamente" },
  { value: "Mantener",                   emoji: "🎯", desc: "Conservar la composición corporal actual" },
  { value: "Rendimiento deportivo",      emoji: "🏃", desc: "Optimizar el cuerpo para el deporte" },
  { value: "Salud general",             emoji: "🩺", desc: "Mejorar indicadores de salud en general" },
]

interface Props {
  patientId: number
  currentGoal?: string | null
  onUpdated: (goal: string) => void
}

export default function GoalSelector({ patientId, currentGoal, onUpdated }: Props) {
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [selected, setSelected] = useState(currentGoal || '')

  const handleSelect = async (goal: string) => {
    setSaving(true)
    try {
      await patientsApi.update(patientId, { goal })
      setSelected(goal)
      onUpdated(goal)
    } catch {}
    setSaving(false)
    setOpen(false)
  }

  const current = GOALS.find(g => g.value === selected)

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-4">
        <Target className="w-4 h-4 text-med-cyan" />
        <h3 className="font-semibold text-med-text">Objetivo</h3>
      </div>

      {selected && !open ? (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{current?.emoji}</span>
            <div>
              <p className="text-sm font-semibold text-med-text">{selected}</p>
              <p className="text-xs text-med-muted">{current?.desc}</p>
            </div>
          </div>
          <button
            onClick={() => setOpen(true)}
            className="text-xs text-med-cyan hover:text-med-cyan-dark transition-colors flex items-center gap-1"
          >
            Cambiar <ChevronDown className="w-3 h-3" />
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {!selected && (
            <p className="text-sm text-med-muted mb-3">
              Definí el objetivo para recibir insights personalizados.
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {GOALS.map(goal => (
              <button
                key={goal.value}
                onClick={() => handleSelect(goal.value)}
                disabled={saving}
                className={clsx(
                  'flex items-center gap-3 p-3 rounded-xl border text-left transition-all',
                  selected === goal.value
                    ? 'border-med-cyan bg-med-cyan-light text-med-cyan'
                    : 'border-med-border hover:border-med-cyan hover:bg-med-cyan-light/20 text-med-text'
                )}
              >
                <span className="text-xl flex-shrink-0">{goal.emoji}</span>
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate">{goal.value}</p>
                  <p className="text-xs text-med-muted truncate hidden sm:block">{goal.desc}</p>
                </div>
                {selected === goal.value && <Check className="w-3.5 h-3.5 ml-auto flex-shrink-0" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
