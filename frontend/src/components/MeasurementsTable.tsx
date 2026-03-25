import { useState } from 'react'
import clsx from 'clsx'
import { MeasurementRecord, MeasurementItem } from '../types'
import { InfoTooltip } from './Tooltip'

type Tab = 'basicos' | 'diametros' | 'perimetros' | 'pliegues'

const TABS: { key: Tab; label: string; tooltipKey?: string }[] = [
  { key: 'basicos',    label: 'Básicos' },
  { key: 'diametros',  label: 'Diámetros',  tooltipKey: 'diametros' },
  { key: 'perimetros', label: 'Perímetros', tooltipKey: 'perimetros' },
  { key: 'pliegues',   label: 'Pliegues',   tooltipKey: 'pliegues' },
]

function ScoreZBar({ value }: { value?: number }) {
  if (value == null) return <span className="text-med-muted text-xs">—</span>
  const abs = Math.min(Math.abs(value), 4)
  const color = abs > 2 ? '#F59E0B' : value > 0 ? '#00B4D8' : '#7209B7'
  return (
    <div className="flex items-center gap-2">
      <div className="relative w-20 h-1.5 bg-med-border rounded-full overflow-hidden">
        <div className="absolute top-0 left-1/2 w-px h-full bg-gray-300" />
        <div
          className="absolute top-0 h-full rounded-full"
          style={{
            width: `${abs / 4 * 50}%`,
            left: value >= 0 ? '50%' : `${50 - abs / 4 * 50}%`,
            backgroundColor: color,
          }}
        />
      </div>
      <span className="text-xs font-mono" style={{ color }}>
        {value > 0 ? '+' : ''}{value.toFixed(2)}
      </span>
    </div>
  )
}

export default function MeasurementsTable({ measurement }: { measurement: MeasurementRecord }) {
  const [tab, setTab] = useState<Tab>('basicos')

  const getRows = (): MeasurementItem[] => {
    const d = measurement.data
    if (tab === 'basicos')    return Object.values(d.basic_measurements)
    if (tab === 'diametros')  return Object.values(d.diameters)
    if (tab === 'perimetros') return Object.values(d.perimeters)
    return Object.values(d.skinfolds)
  }

  return (
    <div className="card">
      <h3 className="font-semibold text-med-text mb-5">Mediciones detalladas</h3>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-med-bg rounded-lg mb-5">
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={clsx(
              'flex-1 py-1.5 px-2 rounded-md text-xs font-medium transition-all flex items-center justify-center gap-1',
              tab === t.key ? 'bg-white text-med-text shadow-card' : 'text-med-muted hover:text-med-text',
            )}
          >
            {t.label}
            {t.tooltipKey && <InfoTooltip termKey={t.tooltipKey} />}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-med-border">
              <th className="text-left text-xs font-medium text-med-muted pb-2 w-44">Medición</th>
              <th className="text-right text-xs font-medium text-med-muted pb-2 pr-4">Resultado</th>
              <th className="text-right text-xs font-medium text-med-muted pb-2 pr-4">Ajustado</th>
              <th className="text-right text-xs font-medium text-med-muted pb-2 pr-4">Dif.</th>
              <th className="text-left text-xs font-medium text-med-muted pb-2 pl-2 flex items-center gap-1">
                Score Z <InfoTooltip termKey="score-z" />
              </th>
            </tr>
          </thead>
          <tbody>
            {getRows().map((row, i) => (
              <tr key={i} className="border-b border-med-border/50 hover:bg-med-bg/50 transition-colors">
                <td className="py-2.5 text-sm text-med-text">{row.label}</td>
                <td className="py-2.5 text-right pr-4">
                  <span className="text-sm font-semibold text-med-text">{row.value?.toFixed(2)}</span>
                  <span className="text-xs text-med-muted ml-1">{row.unit}</span>
                </td>
                <td className="py-2.5 text-right pr-4 text-xs text-med-muted font-mono">
                  {row.adjusted != null ? row.adjusted.toFixed(2) : '—'}
                </td>
                <td className="py-2.5 text-right pr-4">
                  {row.diff != null ? (
                    <span className={clsx('text-xs font-medium', row.diff > 0 ? 'text-med-cyan' : row.diff < 0 ? 'text-med-purple' : 'text-med-muted')}>
                      {row.diff > 0 ? '+' : ''}{row.diff.toFixed(2)}
                    </span>
                  ) : <span className="text-xs text-med-muted">—</span>}
                </td>
                <td className="py-2.5 pl-2"><ScoreZBar value={row.score_z} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
