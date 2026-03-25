import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { MeasurementRecord } from '../types'
import { InfoTooltip } from './Tooltip'

const TOOLTIPS: Record<string, string> = {
  adiposa: 'masa-adiposa',
  muscular: 'masa-muscular',
  osea: 'masa-osea',
  residual: 'masa-residual',
  piel: 'masa-piel',
}

export default function BodyMassChart({ measurement }: { measurement: MeasurementRecord }) {
  const masses = measurement.data.body_masses
  const chartData = Object.entries(masses)
    .filter(([k]) => k !== 'total')
    .map(([k, m]) => ({ name: m.label, value: m.percentage ?? 0, kg: m.kg, color: m.color, tooltipKey: TOOLTIPS[k] }))
  const total = masses.total

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="font-semibold text-med-text">Fraccionamiento 5 Masas</h3>
          <p className="text-xs text-med-muted mt-0.5">Método D. Kerr, 1988</p>
        </div>
        {total && (
          <div className="text-right">
            <p className="text-2xl font-light text-med-text">
              {total.kg?.toFixed(1)} <span className="text-sm text-med-muted">kg</span>
            </p>
            <p className="text-xs text-med-muted">Masa total</p>
          </div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row items-center gap-6">
        <div className="w-full lg:w-60 h-52 flex-shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={chartData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" strokeWidth={2} stroke="#F8F9FB">
                {chartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip formatter={(v: number, n: string) => [`${v.toFixed(1)}%`, n]} contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #E8EAED' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="flex-1 space-y-2.5 w-full">
          {chartData.map(item => (
            <div key={item.name} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-sm text-med-text">{item.name}</span>
                <InfoTooltip termKey={item.tooltipKey || ''} />
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-med-muted font-mono">{item.kg?.toFixed(2)} kg</span>
                <span className="text-sm font-semibold text-med-text w-12 text-right">{item.value?.toFixed(1)}%</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
