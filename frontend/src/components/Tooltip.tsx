import { useState } from 'react'
import { Info } from 'lucide-react'

const DEFINITIONS: Record<string, string> = {
  'score-z': 'El Score Z indica cuántos desvíos estándar está tu medida respecto a la media de referencia para tu edad y sexo. 0 = promedio; +2 o -2 = lejos del promedio.',
  'imc': 'Índice de Masa Corporal: peso (kg) ÷ talla² (m²). Rango normal: 18.5–24.9 kg/m².',
  'bsa': 'Área de Superficie Corporal (Body Surface Area): estimación del área total de la piel. Útil para calcular dosis de medicamentos.',
  'endo': 'Endomorfia: indica el nivel de adiposidad relativa (grasa corporal). Valores bajos = menos grasa.',
  'meso': 'Mesomorfia: indica el desarrollo músculo-esquelético. Valores altos = mayor masa muscular y ósea.',
  'ecto': 'Ectomorfia: indica la linearidad relativa del cuerpo. Valores altos = más delgado y estirado.',
  'masa-adiposa': 'Tejido graso total del cuerpo. Incluye grasa subcutánea y visceral.',
  'masa-muscular': 'Tejido muscular total. Es el principal componente metabólicamente activo del cuerpo.',
  'masa-osea': 'Masa del esqueleto. Relativamente estable; refleja la densidad y el tamaño óseo.',
  'masa-residual': 'Masa de órganos internos y vísceras (corazón, pulmones, hígado, riñones, etc.).',
  'masa-piel': 'Peso estimado de la piel, proporcional al área de superficie corporal.',
  'pliegues': 'Medición del espesor de la grasa subcutánea en distintos puntos del cuerpo con un calibre (plicómetro).',
  'perimetros': 'Circunferencias de distintas partes del cuerpo. Reflejan tanto músculo como grasa en esa zona.',
  'diametros': 'Anchura de estructuras óseas. Indica el tamaño del esqueleto y las proporciones corporales.',
  'cociente-am': 'Relación grasa/músculo. Cuanto más bajo, mejor composición corporal general.',
  'cociente-mo': 'Relación músculo/hueso. Indica cuánto músculo hay por unidad de masa ósea.',
}

export function InfoTooltip({ termKey }: { termKey: string }) {
  const [show, setShow] = useState(false)
  const content = DEFINITIONS[termKey]
  if (!content) return null

  return (
    <span className="relative inline-flex ml-1">
      <button
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
        className="text-med-muted hover:text-med-cyan transition-colors"
        type="button"
      >
        <Info className="w-3.5 h-3.5" />
      </button>
      {show && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-med-text text-white text-xs rounded-lg px-3 py-2 shadow-lg z-50 leading-relaxed pointer-events-none">
          {content}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-med-text" />
        </div>
      )}
    </span>
  )
}
