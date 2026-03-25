import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { MeasurementRecord } from '../types'

export default function EvolutionChart({ measurements }: { measurements: MeasurementRecord[] }) {
  if (measurements.length < 2) return null

  const data = measurements.map(m => ({
    label: `#${m.measurement_number || '?'}`,
    date: m.measurement_date,
    peso: m.data.basic_measurements?.peso?.value,
    adiposaPct: m.data.body_masses?.adiposa?.percentage,
    muscularPct: m.data.body_masses?.muscular?.percentage,
    adiposaKg: m.data.body_masses?.adiposa?.kg,
    muscularKg: m.data.body_masses?.muscular?.kg,
  }))

  const chartStyle = { fontSize: 12, borderRadius: 8, border: '1px solid #E8EAED' }
  const tickStyle = { fontSize: 11, fill: '#6B7280' }

  return (
    <div className="card">
      <h3 className="font-semibold text-med-text mb-1">Evolución Histórica</h3>
      <p className="text-xs text-med-muted mb-6">{measurements.length} mediciones registradas</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <p className="text-xs font-medium text-med-muted uppercase tracking-wider mb-3">Peso (kg)</p>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EAED" />
                <XAxis dataKey="label" tick={tickStyle} axisLine={false} tickLine={false} />
                <YAxis tick={tickStyle} axisLine={false} tickLine={false} width={38} />
                <Tooltip contentStyle={chartStyle} />
                <Line type="monotone" dataKey="peso" stroke="#00B4D8" strokeWidth={2} dot={{ fill: '#00B4D8', r: 4 }} name="Peso" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-med-muted uppercase tracking-wider mb-3">Composición Corporal (%)</p>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E8EAED" />
                <XAxis dataKey="label" tick={tickStyle} axisLine={false} tickLine={false} />
                <YAxis tick={tickStyle} axisLine={false} tickLine={false} width={38} />
                <Tooltip contentStyle={chartStyle} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="adiposaPct" stroke="#FF6B6B" strokeWidth={2} dot={{ fill: '#FF6B6B', r: 4 }} name="% Adiposa" />
                <Line type="monotone" dataKey="muscularPct" stroke="#10B981" strokeWidth={2} dot={{ fill: '#10B981', r: 4 }} name="% Muscular" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  )
}
