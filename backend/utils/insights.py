"""
Rule-based insights engine for body composition reports.
Generates actionable insights based on measurements, classifications,
Score-Z values, historical trends, and the patient's goal.
"""
from typing import Optional


GOALS = [
    "Bajar grasa corporal",
    "Ganar masa muscular",
    "Mejorar composición corporal",
    "Mantener",
    "Rendimiento deportivo",
    "Salud general",
]

# Insight types: positive | warning | info | goal | trend
def generate_insights(data: dict, goal: Optional[str] = None, prev_data: Optional[dict] = None) -> list[dict]:
    insights = []

    classifications = data.get("classifications", {})
    body_masses = data.get("body_masses", {})
    additional = data.get("additional_data", {})
    somatotype = data.get("somatotype", {})
    basic = data.get("basic_measurements", {})

    adiposa = classifications.get("tejido_adiposo", {})
    muscular = classifications.get("tejido_muscular", {})
    coc_am = classifications.get("cociente_adiposo_muscular", {})
    coc_mo = classifications.get("cociente_muscular_oseo", {})

    adiposa_pct = adiposa.get("percentage")
    adiposa_rating = adiposa.get("rating", "")
    muscular_pct = muscular.get("percentage")
    muscular_rating = muscular.get("rating", "")
    am_val = coc_am.get("value")
    am_rating = coc_am.get("rating", "")
    mo_val = coc_mo.get("value")
    mo_rating = coc_mo.get("rating", "")

    imc = additional.get("imc")
    meso = somatotype.get("meso")
    endo = somatotype.get("endo")

    # ── Tejido adiposo ───────────────────────────────────────────────────────
    if adiposa_rating in ("Excelente", "Muy bueno"):
        insights.append({
            "type": "positive",
            "title": "Grasa corporal óptima",
            "body": f"Tu porcentaje de tejido adiposo ({adiposa_pct:.1f}%) está en rango {adiposa_rating.lower()}. "
                    f"Reflejá ese trabajo en la dieta y el entrenamiento para mantenerlo.",
            "metric": f"{adiposa_pct:.1f}%",
            "metric_label": "Tejido adiposo",
        })
    elif adiposa_rating == "Bueno":
        insights.append({
            "type": "info",
            "title": "Grasa corporal en buen rango",
            "body": f"Con {adiposa_pct:.1f}% de tejido adiposo estás en rango bueno. "
                    f"Pequeñas mejoras en la alimentación podrían llevarte a 'Muy bueno'.",
            "metric": f"{adiposa_pct:.1f}%",
            "metric_label": "Tejido adiposo",
        })
    elif adiposa_rating in ("Aceptable", "Elevado"):
        insights.append({
            "type": "warning",
            "title": "Porcentaje de grasa a trabajar",
            "body": f"Tu tejido adiposo ({adiposa_pct:.1f}%) está en nivel {adiposa_rating.lower()}. "
                    f"Reducir el déficit calórico moderado y mantener el entrenamiento ayudarán a descenderlo.",
            "metric": f"{adiposa_pct:.1f}%",
            "metric_label": "Tejido adiposo",
        })

    # ── Tejido muscular ──────────────────────────────────────────────────────
    if muscular_rating == "Excelente":
        insights.append({
            "type": "positive",
            "title": "Masa muscular excelente",
            "body": f"Con {muscular_pct:.1f}% de tejido muscular superás el umbral de excelencia. "
                    f"El entrenamiento de fuerza está dando resultados muy concretos.",
            "metric": f"{muscular_pct:.1f}%",
            "metric_label": "Tejido muscular",
        })
    elif muscular_rating == "Muy bueno":
        insights.append({
            "type": "positive",
            "title": "Masa muscular muy buena",
            "body": f"Tu tejido muscular ({muscular_pct:.1f}%) está en nivel muy bueno. "
                    f"Mantener el volumen de entrenamiento y la ingesta proteica sostendrá este resultado.",
            "metric": f"{muscular_pct:.1f}%",
            "metric_label": "Tejido muscular",
        })
    elif muscular_rating in ("Bajo", "Muy bajo"):
        insights.append({
            "type": "warning",
            "title": "Músculo por debajo del ideal",
            "body": f"Con {muscular_pct:.1f}% de tejido muscular hay margen de mejora. "
                    f"Aumentar la frecuencia de entrenamiento de fuerza y el consumo de proteínas es clave.",
            "metric": f"{muscular_pct:.1f}%",
            "metric_label": "Tejido muscular",
        })

    # ── Cociente adiposo/muscular ─────────────────────────────────────────────
    if am_val and am_rating:
        if am_rating in ("Excelente", "Muy bueno", "Bueno"):
            insights.append({
                "type": "positive",
                "title": f"Relación grasa/músculo: {am_rating.lower()}",
                "body": f"El cociente adiposo/muscular ({am_val:.3f}) indica que tu cuerpo tiene buena proporción "
                        f"de músculo respecto a la grasa. Es el indicador más representativo de composición corporal.",
                "metric": f"{am_val:.3f}",
                "metric_label": "Cociente Adip/Musc",
            })
        elif am_rating in ("Elevado", "Muy elevado"):
            insights.append({
                "type": "warning",
                "title": "Relación grasa/músculo elevada",
                "body": f"El cociente adiposo/muscular ({am_val:.3f}) indica más grasa relativa respecto al músculo. "
                        f"Trabajar en bajar grasa O subir músculo mejorará este ratio.",
                "metric": f"{am_val:.3f}",
                "metric_label": "Cociente Adip/Musc",
            })

    # ── Cociente muscular/óseo ────────────────────────────────────────────────
    if mo_val and mo_rating in ("Bajo", "Aceptable"):
        insights.append({
            "type": "info",
            "title": "Relación músculo/hueso a optimizar",
            "body": f"El cociente muscular/óseo ({mo_val:.3f}) está en nivel {mo_rating.lower()}. "
                    f"Más músculo relativo al tamaño del esqueleto mejora la funcionalidad y el metabolismo.",
            "metric": f"{mo_val:.3f}",
            "metric_label": "Cociente Musc/Óseo",
        })

    # ── IMC ──────────────────────────────────────────────────────────────────
    if imc:
        if 18.5 <= imc <= 24.9:
            insights.append({
                "type": "positive",
                "title": "IMC en rango normal",
                "body": f"Tu IMC de {imc:.1f} kg/m² está dentro del rango normal (18.5–24.9). "
                        f"Recordá que el IMC no distingue músculo de grasa: los otros indicadores son más precisos.",
                "metric": f"{imc:.1f}",
                "metric_label": "IMC kg/m²",
            })
        elif imc >= 25:
            insights.append({
                "type": "info",
                "title": "IMC elevado — contexto importante",
                "body": f"Tu IMC es {imc:.1f} kg/m², pero si tu masa muscular es alta esto puede ser normal. "
                        f"Usá el fraccionamiento de 5 masas como referencia más precisa.",
                "metric": f"{imc:.1f}",
                "metric_label": "IMC kg/m²",
            })

    # ── Somatotipo ────────────────────────────────────────────────────────────
    if meso and endo:
        if meso >= 6 and endo <= 4:
            insights.append({
                "type": "positive",
                "title": "Somatotipo mesomorfo dominante",
                "body": f"Con mesomorfia {meso:.1f} y endomorfia {endo:.1f} tu cuerpo responde muy bien "
                        f"al entrenamiento de fuerza. Tenés un perfil con alta capacidad de desarrollo muscular.",
                "metric": f"MESO {meso:.1f}",
                "metric_label": "Somatotipo",
            })
        elif endo >= 5:
            insights.append({
                "type": "info",
                "title": "Somatotipo con componente endomórfico",
                "body": f"Tu endomorfia ({endo:.1f}) indica mayor tendencia a acumular grasa. "
                        f"Estrategias de control calórico y cardio son especialmente efectivas para vos.",
                "metric": f"ENDO {endo:.1f}",
                "metric_label": "Somatotipo",
            })

    # ── Insights por objetivo ────────────────────────────────────────────────
    if goal:
        goal_insight = _goal_insight(goal, adiposa_pct, adiposa_rating, muscular_pct, muscular_rating, am_val)
        if goal_insight:
            insights.append(goal_insight)

    # ── Tendencias (si hay medición anterior) ────────────────────────────────
    if prev_data:
        trend_insights = _trend_insights(data, prev_data)
        insights.extend(trend_insights)

    return insights


def _goal_insight(goal, adiposa_pct, adiposa_rating, muscular_pct, muscular_rating, am_val) -> Optional[dict]:
    if goal == "Bajar grasa corporal":
        if adiposa_rating in ("Excelente", "Muy bueno"):
            return {
                "type": "goal",
                "title": "Objetivo alcanzado: grasa corporal",
                "body": f"Tu objetivo de bajar grasa se refleja en los resultados: {adiposa_pct:.1f}% está en rango {adiposa_rating.lower()}. "
                        f"El próximo foco podría ser mantener o ganar músculo.",
                "metric": f"{adiposa_pct:.1f}%",
                "metric_label": "Tu objetivo",
            }
        else:
            return {
                "type": "goal",
                "title": "En camino hacia tu objetivo",
                "body": f"Para bajar grasa corporal: mantené un déficit calórico moderado (300-500 kcal), "
                        f"priorizá proteínas (1.6-2g por kg de peso) y combiná fuerza con cardio.",
                "metric": f"{adiposa_pct:.1f}%" if adiposa_pct else "—",
                "metric_label": "Tu objetivo",
            }

    elif goal == "Ganar masa muscular":
        if muscular_rating in ("Excelente", "Muy bueno"):
            return {
                "type": "goal",
                "title": "Excelente masa muscular para tu objetivo",
                "body": f"Con {muscular_pct:.1f}% de tejido muscular ya estás en nivel {muscular_rating.lower()}. "
                        f"Para seguir ganando: superávit calórico moderado + progresión de cargas.",
                "metric": f"{muscular_pct:.1f}%",
                "metric_label": "Tu objetivo",
            }
        else:
            return {
                "type": "goal",
                "title": "Estrategia para tu objetivo muscular",
                "body": f"Para ganar músculo: superávit calórico de 200-300 kcal, consumo proteico de 2g/kg, "
                        f"entrenamiento de fuerza progresivo 3-4 veces por semana.",
                "metric": f"{muscular_pct:.1f}%" if muscular_pct else "—",
                "metric_label": "Tu objetivo",
            }

    elif goal == "Mejorar composición corporal":
        return {
            "type": "goal",
            "title": "Composición corporal — clave a seguir",
            "body": f"El cociente adiposo/muscular ({am_val:.3f} — {'ideal' if am_val and am_val < 0.5 else 'a mejorar'}) "
                    f"es tu mejor indicador de progreso. Bajarlo requiere bajar grasa, subir músculo, o ambos.",
            "metric": f"{am_val:.3f}" if am_val else "—",
            "metric_label": "Tu objetivo",
        }

    elif goal == "Rendimiento deportivo":
        return {
            "type": "goal",
            "title": "Perfil para rendimiento deportivo",
            "body": f"Para rendimiento: la relación músculo/óseo y el somatotipo mesomorfo son claves. "
                    f"Priorizá mantener o mejorar la masa muscular sin aumentar la grasa.",
            "metric": None,
            "metric_label": "Tu objetivo",
        }

    return None


def _trend_insights(current: dict, prev: dict) -> list[dict]:
    insights = []

    cur_adiposa = current.get("body_masses", {}).get("adiposa", {}).get("kg")
    prev_adiposa = prev.get("body_masses", {}).get("adiposa", {}).get("kg")

    cur_muscular = current.get("body_masses", {}).get("muscular", {}).get("kg")
    prev_muscular = prev.get("body_masses", {}).get("muscular", {}).get("kg")

    cur_peso = current.get("basic_measurements", {}).get("peso", {}).get("value")
    prev_peso = prev.get("basic_measurements", {}).get("peso", {}).get("value")

    if cur_adiposa and prev_adiposa:
        diff = cur_adiposa - prev_adiposa
        if diff < -0.3:
            insights.append({
                "type": "trend",
                "title": f"Bajaste {abs(diff):.2f} kg de grasa",
                "body": f"Respecto a la medición anterior, perdiste {abs(diff):.2f} kg de masa adiposa. "
                        f"Es un avance concreto y medible.",
                "metric": f"{diff:+.2f} kg",
                "metric_label": "Masa adiposa",
                "direction": "down_good",
            })
        elif diff > 0.3:
            insights.append({
                "type": "trend",
                "title": f"Aumentaste {diff:.2f} kg de grasa",
                "body": f"La masa adiposa subió {diff:.2f} kg respecto a la última medición. "
                        f"Revisá la adherencia al plan nutricional.",
                "metric": f"{diff:+.2f} kg",
                "metric_label": "Masa adiposa",
                "direction": "up_bad",
            })

    if cur_muscular and prev_muscular:
        diff = cur_muscular - prev_muscular
        if diff > 0.3:
            insights.append({
                "type": "trend",
                "title": f"Ganaste {diff:.2f} kg de músculo",
                "body": f"La masa muscular aumentó {diff:.2f} kg desde la última medición. "
                        f"El entrenamiento y la nutrición están funcionando.",
                "metric": f"{diff:+.2f} kg",
                "metric_label": "Masa muscular",
                "direction": "up_good",
            })
        elif diff < -0.3:
            insights.append({
                "type": "trend",
                "title": f"Perdiste {abs(diff):.2f} kg de músculo",
                "body": f"La masa muscular bajó {abs(diff):.2f} kg. Revisá el volumen de entrenamiento "
                        f"y la ingesta proteica.",
                "metric": f"{diff:+.2f} kg",
                "metric_label": "Masa muscular",
                "direction": "down_bad",
            })

    if cur_peso and prev_peso:
        diff = cur_peso - prev_peso
        if abs(diff) > 0.5:
            insights.append({
                "type": "trend",
                "title": f"Peso: {diff:+.1f} kg desde la última medición",
                "body": f"El cambio de peso total fue de {diff:+.1f} kg. "
                        f"Lo importante es ver si ese cambio viene de grasa o de músculo.",
                "metric": f"{diff:+.1f} kg",
                "metric_label": "Peso",
                "direction": "neutral",
            })

    return insights
