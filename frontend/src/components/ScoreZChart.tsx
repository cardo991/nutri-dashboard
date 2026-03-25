import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceLine, ResponsiveContainer, Cell } from 'recharts'
import { MeasurementRecord } from '../types'
import { InfoTooltip } from './Tooltip'

export default function ScoreZChart({ measurement }: { measurement: MeasurementRecord }) {
  const masses = measurement.data.body_masses
  const data = Object.entries(masses)
    .filter(([k, m]) => k !== 'total' && m.score_z != null)
    .map(([, m]) => ({
      name: m.label.replace('Masa ', ''),
      score_z: m.score_z!,
    }))

  if (!data.length) return null

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-6">
        <h3 className="font-semibold text-med-text">Score Z — Masas Corporales</h3>
        <InfoTooltip termKey="score-z" />
      </div>

      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 8, right: 28, top: 4, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E8EAED" />
            <XAxis type="number" domain={[-4, 4]} tickCount={9} tick={{ fontSize: 11, fill: '#6B7280' }} tickLine={false} axisLine={false} />
            <YAxis type="category" dataKey="name" width={80} tick={{ fontSize: 11, fill: '#6B7280' }} tickLine={false} axisLine={false} />
            <Tooltip formatter={(v: number) => [v.toFixed(2), 'Score Z']} contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #E8EAED' }} />
            <ReferenceLine x={0} stroke="#1A1D23" strokeWidth={1.5} />
            <ReferenceLine x={2} stroke="#F59E0B" strokeDasharray="4 4" strokeWidth={1} />
            <ReferenceLine x={-2} stroke="#F59E0B" strokeDasharray="4 4" strokeWidth={1} />
            <Bar dataKey="score_z" radius={[0, 4, 4, 0]} barSize={14}>
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.score_z >= 0 ? '#00B4D8' : '#7209B7'} fillOpacity={0.85} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="flex items-center gap-4 mt-3 pt-3 border-t border-med-border text-xs text-med-muted">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-2 rounded-sm bg-med-cyan opacity-85" />
          <span>Por encima del promedio</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-2 rounded-sm bg-med-purple opacity-85" />
          <span>Por debajo del promedio</span>
        </div>
        <div className="flex items-center gap-1.5 ml-auto">
          <div className="w-4 border-t border-dashed border-amber-400" />
          <span>±2 referencia</span>
        </div>
      </div>
    </div>
  )
}
