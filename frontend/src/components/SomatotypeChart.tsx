import { useRef, useEffect } from 'react'
import { MeasurementRecord } from '../types'
import { InfoTooltip } from './Tooltip'

export default function SomatotypeChart({ measurement }: { measurement: MeasurementRecord }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const soma = measurement.data.somatotype

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || !soma) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const W = canvas.width
    const H = canvas.height
    const cx = W / 2
    const cy = H / 2 + 16
    const scale = 26

    ctx.clearRect(0, 0, W, H)
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, W, H)

    // Grid
    ctx.strokeStyle = '#F0F2F5'
    ctx.lineWidth = 0.5
    for (let v = -8; v <= 10; v += 2) {
      ctx.beginPath(); ctx.moveTo(cx - 7 * scale, cy - v * scale * 0.5); ctx.lineTo(cx + 7 * scale, cy - v * scale * 0.5); ctx.stroke()
    }
    for (let h = -6; h <= 6; h += 2) {
      ctx.beginPath(); ctx.moveTo(cx + h * scale, cy - 10 * scale); ctx.lineTo(cx + h * scale, cy + 5 * scale); ctx.stroke()
    }

    // Axes
    ctx.strokeStyle = '#CBD5E0'
    ctx.lineWidth = 1
    ctx.beginPath(); ctx.moveTo(cx - 7 * scale, cy); ctx.lineTo(cx + 7 * scale, cy); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(cx, cy - 10 * scale); ctx.lineTo(cx, cy + 5 * scale); ctx.stroke()

    // Triangle
    ctx.strokeStyle = '#E8EAED'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.moveTo(cx - 6 * scale, cy + 4 * scale)
    ctx.lineTo(cx + 6 * scale, cy + 4 * scale)
    ctx.lineTo(cx, cy - 10 * scale)
    ctx.closePath()
    ctx.stroke()

    // Axis ticks
    ctx.fillStyle = '#9CA3AF'
    ctx.font = '10px Inter, sans-serif'
    ctx.textAlign = 'center'
    for (let v = -6; v <= 6; v += 2) {
      ctx.fillText(String(v), cx + v * scale, cy + 5 * scale + 14)
    }
    ctx.textAlign = 'right'
    for (let h = -8; h <= 10; h += 2) {
      if (h !== 0) ctx.fillText(String(h), cx - 7 * scale - 4, cy - h * scale * 0.5 + 3)
    }

    // Labels
    ctx.font = 'bold 10px Inter, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#FF6B6B'; ctx.fillText('ENDO', cx - 6 * scale, cy + 4 * scale + 18)
    ctx.fillStyle = '#00B4D8'; ctx.fillText('ECTO', cx + 6 * scale, cy + 4 * scale + 18)
    ctx.fillStyle = '#10B981'; ctx.fillText('MESO', cx, cy - 10 * scale - 10)

    const toCanvas = (x: number, y: number) => ({ px: cx + x * scale, py: cy - y * scale * 0.5 })

    // Previous point
    if (soma.prev_x != null && soma.prev_y != null) {
      const p = toCanvas(soma.prev_x, soma.prev_y)
      ctx.fillStyle = '#94A3B8'
      ctx.beginPath(); ctx.arc(p.px, p.py, 7, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#FFF'; ctx.font = 'bold 9px Inter'; ctx.textAlign = 'center'
      ctx.fillText('A', p.px, p.py + 3)
    }

    // Current point
    if (soma.x != null && soma.y != null) {
      const p = toCanvas(soma.x, soma.y)
      const grd = ctx.createRadialGradient(p.px, p.py, 0, p.px, p.py, 18)
      grd.addColorStop(0, 'rgba(0,180,216,0.25)'); grd.addColorStop(1, 'rgba(0,180,216,0)')
      ctx.fillStyle = grd
      ctx.beginPath(); ctx.arc(p.px, p.py, 18, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#00B4D8'
      ctx.beginPath(); ctx.arc(p.px, p.py, 9, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = '#FFF'; ctx.lineWidth = 2; ctx.stroke()
    }
  }, [soma])

  if (!soma?.endo && !soma?.meso && !soma?.ecto) return null

  return (
    <div className="card">
      <div className="flex items-center gap-2 mb-5">
        <h3 className="font-semibold text-med-text">Somatocarta</h3>
        <span className="text-xs text-med-muted">Heath & Carter, 1990</span>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <canvas ref={canvasRef} width={360} height={300} className="rounded-lg border border-med-border w-full lg:w-auto flex-shrink-0" />

        <div className="flex-1 space-y-5">
          {/* Bars */}
          <div className="space-y-3">
            {[
              { label: 'Endomorfia', value: soma.endo, color: '#FF6B6B', desc: 'Adiposidad relativa', key: 'endo' },
              { label: 'Mesomorfia', value: soma.meso, color: '#10B981', desc: 'Músculo-Robustez',   key: 'meso' },
              { label: 'Ectomorfia', value: soma.ecto, color: '#00B4D8', desc: 'Linearidad relativa', key: 'ecto' },
            ].map(item => (
              <div key={item.key}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5 text-sm text-med-text">
                    {item.label} <InfoTooltip termKey={item.key} />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-med-muted">{item.desc}</span>
                    <span className="text-sm font-semibold" style={{ color: item.color }}>{item.value?.toFixed(1)}</span>
                  </div>
                </div>
                <div className="h-1.5 bg-med-border rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${Math.min((item.value || 0) / 9 * 100, 100)}%`, backgroundColor: item.color }} />
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-med-border pt-4 grid grid-cols-2 gap-2">
            <div className="bg-med-bg rounded-lg p-3">
              <p className="text-xs text-med-muted">X (Ecto−Endo)</p>
              <p className="text-sm font-semibold text-med-text mt-0.5">{soma.x?.toFixed(2)}</p>
            </div>
            <div className="bg-med-bg rounded-lg p-3">
              <p className="text-xs text-med-muted">Y (2×Meso−(Ecto+Endo))</p>
              <p className="text-sm font-semibold text-med-text mt-0.5">{soma.y?.toFixed(2)}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs text-med-muted">
            <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-med-cyan" /><span>Medición actual</span></div>
            {soma.prev_x != null && <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-full bg-slate-400" /><span>Medición anterior</span></div>}
          </div>
        </div>
      </div>
    </div>
  )
}
