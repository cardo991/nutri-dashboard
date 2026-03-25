import { useEffect, useState } from 'react'
import { TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Info, Target, Minus, Loader2, Sparkles } from 'lucide-react'
import clsx from 'clsx'
import { api } from '../api/client'

interface Insight {
  type: 'positive' | 'warning' | 'info' | 'goal' | 'trend'
  title: string
  body: string
  metric?: string | null
  metric_label?: string
  direction?: 'up_good' | 'up_bad' | 'down_good' | 'down_bad' | 'neutral'
}

interface Props {
  patientId: number
  goalSet: boolean
}

const TYPE_CONFIG = {
  positive: {
    icon: CheckCircle,
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    icon_color: 'text-emerald-500',
    title_color: 'text-emerald-800',
  },
  warning: {
    icon: AlertTriangle,
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    icon_color: 'text-amber-500',
    title_color: 'text-amber-800',
  },
  info: {
    icon: Info,
    bg: 'bg-blue-50',
    border: 'border-blue-200',
    icon_color: 'text-blue-500',
    title_color: 'text-blue-800',
  },
  goal: {
    icon: Target,
    bg: 'bg-med-cyan-light',
    border: 'border-med-cyan/30',
    icon_color: 'text-med-cyan',
    title_color: 'text-med-cyan-dark',
  },
  trend: {
    icon: TrendingUp,
    bg: 'bg-violet-50',
    border: 'border-violet-200',
    icon_color: 'text-violet-500',
    title_color: 'text-violet-800',
  },
}

function TrendIcon({ direction }: { direction?: string }) {
  if (!direction || direction === 'neutral') return <Minus className="w-3.5 h-3.5 text-med-muted" />
  if (direction === 'up_good' || direction === 'down_good') return <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
  return <TrendingDown className="w-3.5 h-3.5 text-red-400" />
}

export default function InsightsPanel({ patientId, goalSet }: Props) {
  const [insights, setInsights] = useState<Insight[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const res = await api.get(`/measurements/insights/${patientId}`)
        setInsights(res.data)
      } catch {}
      setLoading(false)
    }
    load()
  }, [patientId, goalSet])

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-5">
        <Sparkles className="w-4 h-4 text-med-cyan" />
        <h3 className="font-semibold text-med-text">Insights</h3>
        {!goalSet && (
          <span className="ml-auto text-xs text-med-muted bg-med-bg border border-med-border px-2 py-0.5 rounded-full">
            Definí tu objetivo para insights personalizados
          </span>
        )}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-24">
          <Loader2 className="w-5 h-5 text-med-cyan animate-spin" />
        </div>
      ) : insights.length === 0 ? (
        <div className="text-center py-8">
          <Info className="w-8 h-8 text-med-border mx-auto mb-2" />
          <p className="text-sm text-med-muted">No hay insights disponibles todavía.</p>
          <p className="text-xs text-med-muted mt-1">Subí un informe para comenzar el análisis.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {insights.map((insight, i) => {
            const config = TYPE_CONFIG[insight.type] || TYPE_CONFIG.info
            const Icon = config.icon
            return (
              <div
                key={i}
                className={clsx('rounded-xl border p-4 flex gap-3', config.bg, config.border)}
              >
                <Icon className={clsx('w-4 h-4 mt-0.5 flex-shrink-0', config.icon_color)} />
                <div className="flex-1 min-w-0">
                  <p className={clsx('text-sm font-semibold mb-1', config.title_color)}>{insight.title}</p>
                  <p className="text-xs text-med-text leading-relaxed">{insight.body}</p>
                </div>
                {insight.metric && (
                  <div className="text-right flex-shrink-0">
                    <div className="flex items-center gap-1 justify-end">
                      {insight.type === 'trend' && <TrendIcon direction={insight.direction} />}
                      <p className={clsx('text-base font-bold', config.title_color)}>{insight.metric}</p>
                    </div>
                    {insight.metric_label && (
                      <p className="text-xs text-med-muted">{insight.metric_label}</p>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
