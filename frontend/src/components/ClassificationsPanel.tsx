import { MeasurementRecord } from '../types'
import RatingBadge from './RatingBadge'
import { InfoTooltip } from './Tooltip'

export default function ClassificationsPanel({ measurement }: { measurement: MeasurementRecord }) {
  const { classifications, additional_data } = measurement.data

  const items = [
    {
      label: 'Tejido Adiposo',
      tooltip: 'masa-adiposa',
      value: classifications.tejido_adiposo?.percentage != null ? `${classifications.tejido_adiposo.percentage.toFixed(1)}%` : '—',
      rating: classifications.tejido_adiposo?.rating,
    },
    {
      label: 'Tejido Muscular',
      tooltip: 'masa-muscular',
      value: classifications.tejido_muscular?.percentage != null ? `${classifications.tejido_muscular.percentage.toFixed(1)}%` : '—',
      rating: classifications.tejido_muscular?.rating,
    },
    {
      label: 'Cociente Adiposo/Muscular',
      tooltip: 'cociente-am',
      value: classifications.cociente_adiposo_muscular?.value?.toFixed(3) ?? '—',
      rating: classifications.cociente_adiposo_muscular?.rating,
    },
    {
      label: 'Cociente Muscular/Óseo',
      tooltip: 'cociente-mo',
      value: classifications.cociente_muscular_oseo?.value?.toFixed(3) ?? '—',
      rating: classifications.cociente_muscular_oseo?.rating,
    },
  ]

  const indices = [
    { label: 'IMC',            value: additional_data.imc?.toFixed(2),             unit: 'kg/m²', tooltip: 'imc' },
    { label: 'BSA',            value: additional_data.bsa?.toFixed(3),             unit: 'm²',    tooltip: 'bsa' },
    { label: 'BSA/BM',         value: additional_data.bsa_bm?.toFixed(1),          unit: 'cm²/kg', tooltip: '' },
    { label: 'Σ 6 pliegues',   value: additional_data.suma_6_pliegues?.toFixed(1), unit: 'mm',    tooltip: 'pliegues' },
    { label: 'Índ. Musc/Óseo', value: additional_data.indice_musculo_oseo?.toFixed(3), unit: '', tooltip: 'cociente-mo' },
    { label: 'Índ. Adip/Musc', value: additional_data.indice_adiposo_muscular?.toFixed(3), unit: '', tooltip: 'cociente-am' },
  ].filter(i => i.value != null)

  return (
    <div className="card">
      <h3 className="font-semibold text-med-text mb-5">Clasificación de Composición Corporal</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {items.map(item => (
          <div key={item.label} className="bg-med-bg rounded-xl p-4 border border-med-border/50">
            <div className="flex items-center gap-1 mb-2">
              <span className="text-xs text-med-muted">{item.label}</span>
              <InfoTooltip termKey={item.tooltip} />
            </div>
            <div className="flex items-end justify-between">
              <span className="text-2xl font-light text-med-text">{item.value}</span>
              {item.rating && <RatingBadge rating={item.rating} />}
            </div>
          </div>
        ))}
      </div>

      {indices.length > 0 && (
        <div className="mt-5 pt-5 border-t border-med-border">
          <p className="text-xs font-medium text-med-muted uppercase tracking-wider mb-3">Índices adicionales</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {indices.map(item => (
              <div key={item.label} className="bg-med-surface border border-med-border rounded-lg p-3">
                <div className="flex items-center gap-1">
                  <p className="text-xs text-med-muted">{item.label}</p>
                  {item.tooltip && <InfoTooltip termKey={item.tooltip} />}
                </div>
                <p className="text-base font-semibold text-med-text mt-1">
                  {item.value} <span className="text-xs text-med-muted font-normal">{item.unit}</span>
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
