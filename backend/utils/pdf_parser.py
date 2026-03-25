import pdfplumber
import re
from typing import Optional
import io


def safe_float(val) -> Optional[float]:
    if val is None:
        return None
    val = str(val).strip().replace(",", ".").replace("%", "")
    try:
        return float(val)
    except (ValueError, TypeError):
        return None


def parse_nutrition_pdf(file_bytes: bytes) -> dict:
    """
    Parses a body composition PDF report (Luciana Nutrición format).
    Returns a structured dict with all measurements.
    """
    result = {
        "basic_info": {},
        "basic_measurements": {},
        "diameters": {},
        "perimeters": {},
        "skinfolds": {},
        "body_masses": {},
        "somatotype": {},
        "classifications": {},
        "additional_data": {},
    }

    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        pages_text = []
        for page in pdf.pages:
            text = page.extract_text() or ""
            pages_text.append(text)

        # ── PAGE 1: Basic info + measurements ────────────────────────────────
        p1 = pages_text[0] if pages_text else ""

        name_match = re.search(r"Nombre:\s*(.+?)\s+Edad:\s*([\d,\.]+)", p1)
        if name_match:
            result["basic_info"]["name"] = name_match.group(1).strip()
            result["basic_info"]["age"] = safe_float(name_match.group(2))

        date_match = re.search(r"Fecha de medición:\s*([\d/]+)", p1)
        if date_match:
            result["basic_info"]["measurement_date"] = date_match.group(1).strip()

        num_match = re.search(r"Número de medición:\s*(\d+)", p1)
        if num_match:
            result["basic_info"]["measurement_number"] = int(num_match.group(1))

        # Peso — has 4 values: result, adjusted, diff, score_z
        peso_m = re.search(r"Peso \(kg\)\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)\s+([-\d,\.]+)", p1)
        if peso_m:
            result["basic_measurements"]["peso"] = {
                "label": "Peso", "unit": "kg",
                "value": safe_float(peso_m.group(1)),
                "adjusted": safe_float(peso_m.group(2)),
                "diff": safe_float(peso_m.group(3)),
                "score_z": safe_float(peso_m.group(4)),
            }

        talla_m = re.search(r"Talla \(cm\)\s+([\d,\.]+)", p1)
        if talla_m:
            result["basic_measurements"]["talla"] = {
                "label": "Talla", "unit": "cm",
                "value": safe_float(talla_m.group(1)),
            }

        talla_sent_m = re.search(r"Talla sentado \(cm\)\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)", p1)
        if talla_sent_m:
            result["basic_measurements"]["talla_sentado"] = {
                "label": "Talla sentado", "unit": "cm",
                "value": safe_float(talla_sent_m.group(1)),
                "adjusted": safe_float(talla_sent_m.group(2)),
                "score_z": safe_float(talla_sent_m.group(3)),
            }

        # Diameters
        diameter_defs = [
            ("biacromial",          "Biacromial",            r"Biacromial\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)"),
            ("torax_transverso",    "Tórax Transverso",      r"Tórax Transverso\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)"),
            ("torax_anteroposterior","Tórax Anteropost.",     r"Tórax Anteroposterior\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)"),
            ("bi_iliocrestideo",    "Bi-iliocrestídeo",      r"Bi-iliocrestídeo\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)"),
            ("humeral",             "Humeral",               r"Humeral \(biepicondilar\)\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)"),
            ("femoral",             "Femoral",               r"Femoral \(biepicondilar\)\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)"),
        ]
        for key, label, pattern in diameter_defs:
            m = re.search(pattern, p1)
            if m:
                result["diameters"][key] = {
                    "label": label, "unit": "cm",
                    "value": safe_float(m.group(1)),
                    "adjusted": safe_float(m.group(2)),
                    "score_z": safe_float(m.group(3)),
                }

        # Perimeters — some have diff column, some don't
        perimeter_defs = [
            ("cabeza",          "Cabeza",               r"Cabeza\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)(?:\s+([-\d,\.]+))?"),
            ("brazo_relajado",  "Brazo Relajado",       r"Brazo Relajado\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)\s+([-\d,\.]+)"),
            ("brazo_flexionado","Brazo Flex. Tensión",  r"Brazo Flexionado en Tensión\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)\s+([-\d,\.]+)"),
            ("antebrazo",       "Antebrazo",            r"Antebrazo\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)\s+([-\d,\.]+)"),
            ("torax_mesoesternal","Tórax Mesoesternal", r"Tórax Mesoesternal\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)\s+([-\d,\.]+)"),
            ("cintura",         "Cintura (mínima)",     r"Cintura \(mínima\)\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)\s+([-\d,\.]+)"),
            ("caderas",         "Caderas (máxima)",     r"Caderas \(máxima\)\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)\s+([-\d,\.]+)"),
            ("muslo_superior",  "Muslo (superior)",     r"Muslo \(superior\)\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)\s+([-\d,\.]+)"),
            ("muslo_medial",    "Muslo (medial)",       r"Muslo \(medial\)\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)\s+([-\d,\.]+)"),
            ("pantorrilla",     "Pantorrilla (máx.)",   r"Pantorrilla \(máxima\)\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)\s+([-\d,\.]+)"),
        ]
        for key, label, pattern in perimeter_defs:
            m = re.search(pattern, p1)
            if m:
                groups = m.groups()
                result["perimeters"][key] = {
                    "label": label, "unit": "cm",
                    "value": safe_float(groups[0]),
                    "adjusted": safe_float(groups[1]),
                    "diff": safe_float(groups[2]) if len(groups) > 2 else None,
                    "score_z": safe_float(groups[3]) if len(groups) > 3 and groups[3] else safe_float(groups[2]),
                }

        # Skinfolds
        skinfold_defs = [
            ("triceps",      "Tríceps",       r"Tríceps\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)\s+([-\d,\.]+)"),
            ("subescapular", "Subescapular",  r"Subescapular\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)\s+([-\d,\.]+)"),
            ("supraespinal", "Supraespinal",  r"Supraespinal\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)\s+([-\d,\.]+)"),
            ("abdominal",    "Abdominal",     r"Abdominal\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)\s+([-\d,\.]+)"),
            ("muslo_medial", "Muslo (medial)",r"Muslo \(medial\)\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)\s+([-\d,\.]+)"),
            ("pantorrilla",  "Pantorrilla",   r"Pantorrilla\s+([\d,\.]+)\s+([\d,\.]+)\s+([-\d,\.]+)\s+([-\d,\.]+)"),
        ]
        for key, label, pattern in skinfold_defs:
            m = re.search(pattern, p1)
            if m:
                result["skinfolds"][key] = {
                    "label": label, "unit": "mm",
                    "value": safe_float(m.group(1)),
                    "adjusted": safe_float(m.group(2)),
                    "diff": safe_float(m.group(3)),
                    "score_z": safe_float(m.group(4)),
                }

        # ── PAGE 2: Body masses ───────────────────────────────────────────────
        p2 = pages_text[1] if len(pages_text) > 1 else ""

        mass_colors = {
            "adiposa": "#FF6B6B",
            "muscular": "#00B4D8",
            "residual": "#7C3AED",
            "osea": "#10B981",
            "piel": "#F59E0B",
            "total": "#94A3B8",
        }

        mass_table = re.compile(
            r"Masa (Adiposa|Muscular|Residual|Ósea|de la Piel|Total)\s+"
            r"([\d,\.]+)\s+([\d,\.]+)%\s+([\d,\.]+)"
            r"(?:\s+([-\d,\.]+)\s+([-\d,\.]+))?"
        )
        key_map = {
            "Adiposa": "adiposa", "Muscular": "muscular",
            "Residual": "residual", "Ósea": "osea",
            "de la Piel": "piel", "Total": "total",
        }
        for m in mass_table.finditer(p2):
            key = key_map.get(m.group(1))
            if key:
                result["body_masses"][key] = {
                    "label": f"Masa {m.group(1)}",
                    "kg": safe_float(m.group(2)),
                    "percentage": safe_float(m.group(3)),
                    "kg_adjusted": safe_float(m.group(4)),
                    "score_z": safe_float(m.group(5)) if m.group(5) else None,
                    "diff": safe_float(m.group(6)) if m.group(6) else None,
                    "color": mass_colors.get(key, "#888"),
                }

        # ── PAGE 3: Additional data ───────────────────────────────────────────
        p3 = pages_text[2] if len(pages_text) > 2 else ""

        for field, pattern in [
            ("imc",                   r"Indice masa corporal:\s*([\d,\.]+)"),
            ("suma_6_pliegues",        r"Suma de 6 pliegues:\s*([\d,\.]+)"),
            ("indice_musculo_oseo",    r"Indice músculo/óseo:\s*([\d,\.]+)"),
            ("indice_adiposo_muscular",r"Indice adiposo/muscular:\s*([\d,\.]+)"),
            ("bsa",                    r"BSA \(Body Surface Area\):\s*([\d,\.]+)"),
            ("bsa_bm",                 r"BSA/BM:\s*([\d,\.]+)"),
        ]:
            m = re.search(pattern, p3)
            if m:
                result["additional_data"][field] = safe_float(m.group(1))

        tst_m = re.search(r"Talla sentado/talla:\s*([\d,\.]+)%", p3)
        if tst_m:
            result["additional_data"]["talla_sentado_talla"] = safe_float(tst_m.group(1))

        # ── PAGE 4: Somatotype ────────────────────────────────────────────────
        p4 = pages_text[3] if len(pages_text) > 3 else ""

        # ENDO MESO ECTO values — current (first row) and previous (second row)
        rating_block = re.search(
            r"ENDO\s+MESO\s+ECTO.*?\n([\d,\.]+)\s+([\d,\.]+)\s+([\d,\.]+).*?\n([\d,\.]+)\s+([\d,\.]+)\s+([\d,\.]+)",
            p4, re.DOTALL
        )
        if rating_block:
            result["somatotype"]["endo"] = safe_float(rating_block.group(1))
            result["somatotype"]["meso"] = safe_float(rating_block.group(2))
            result["somatotype"]["ecto"] = safe_float(rating_block.group(3))
            result["somatotype"]["endo_prev"] = safe_float(rating_block.group(4))
            result["somatotype"]["meso_prev"] = safe_float(rating_block.group(5))
            result["somatotype"]["ecto_prev"] = safe_float(rating_block.group(6))

        x_m = re.search(r"X \(ecto-endo\):\s*([-\d,\.]+)", p4)
        y_m = re.search(r"Y \(2\*meso-\(ecto\+endo\)\):\s*([-\d,\.]+)", p4)
        if x_m:
            result["somatotype"]["x"] = safe_float(x_m.group(1))
        if y_m:
            result["somatotype"]["y"] = safe_float(y_m.group(1))

        # Previous coords are the second set of x/y values after the first
        prev_coords = re.findall(r"([-\d,\.]+)\s+([\d,\.]+)", p4)
        if len(prev_coords) >= 2:
            result["somatotype"]["prev_x"] = safe_float(prev_coords[1][0])
            result["somatotype"]["prev_y"] = safe_float(prev_coords[1][1])

        # ── PAGE 5: Classifications ───────────────────────────────────────────
        p5 = pages_text[4] if len(pages_text) > 4 else ""

        sex_m = re.search(r"Sexo:\s*(Masculino|Femenino)", p5)
        sex = sex_m.group(1) if sex_m else "Masculino"
        result["classifications"]["sex"] = sex

        act_m = re.search(r"Actividad:\s*(\w+)", p5)
        if act_m:
            result["classifications"]["activity"] = act_m.group(1)

        adip_pct_m = re.search(r"Porcentaje de tejido adiposo:\s*\n?\s*([\d,\.]+)%", p5)
        if adip_pct_m:
            pct = safe_float(adip_pct_m.group(1))
            result["classifications"]["tejido_adiposo"] = {
                "percentage": pct,
                "rating": _classify_adiposo(pct, sex),
            }

        musc_pct_m = re.search(r"Porcentaje de tejido muscular:\s*\n?\s*([\d,\.]+)%", p5)
        if musc_pct_m:
            pct = safe_float(musc_pct_m.group(1))
            result["classifications"]["tejido_muscular"] = {
                "percentage": pct,
                "rating": _classify_muscular(pct, sex),
            }

        coc_am_m = re.search(r"Cociente adiposo/muscular:\s*\n?\s*([\d,\.]+)", p5)
        if coc_am_m:
            val = safe_float(coc_am_m.group(1))
            result["classifications"]["cociente_adiposo_muscular"] = {
                "value": val,
                "rating": _classify_cociente_am(val),
            }

        coc_mo_m = re.search(r"Cociente muscular/óseo:\s*\n?\s*([\d,\.]+)", p5)
        if coc_mo_m:
            val = safe_float(coc_mo_m.group(1))
            result["classifications"]["cociente_muscular_oseo"] = {
                "value": val,
                "rating": _classify_cociente_mo(val),
            }

        suma_m = re.search(r"SUMATORIA DE PLIEGUES\s*([\d,\.]+)", p5)
        if suma_m:
            result["classifications"]["suma_pliegues"] = safe_float(suma_m.group(1))

    return result


# ── Classification helpers ────────────────────────────────────────────────────

def _classify_adiposo(pct: Optional[float], sex: str) -> str:
    if pct is None:
        return "N/A"
    if sex == "Masculino":
        if pct < 18.9:   return "Excelente"
        if pct <= 23.1:  return "Muy bueno"
        if pct <= 27.5:  return "Bueno"
        if pct <= 33.0:  return "Aceptable"
        return "Elevado"
    else:
        if pct < 23.0:   return "Excelente"
        if pct <= 28.0:  return "Muy bueno"
        if pct <= 33.0:  return "Bueno"
        if pct <= 38.0:  return "Aceptable"
        return "Elevado"


def _classify_muscular(pct: Optional[float], sex: str) -> str:
    if pct is None:
        return "N/A"
    if sex == "Masculino":
        if pct > 50.7:   return "Excelente"
        if pct >= 47.4:  return "Muy bueno"
        if pct >= 40.5:  return "Bueno"
        if pct >= 37.1:  return "Bajo"
        return "Muy bajo"
    else:
        if pct > 46.0:   return "Excelente"
        if pct >= 42.0:  return "Muy bueno"
        if pct >= 36.0:  return "Bueno"
        if pct >= 32.0:  return "Bajo"
        return "Muy bajo"


def _classify_cociente_am(val: Optional[float]) -> str:
    if val is None:
        return "N/A"
    if val < 0.4:    return "Excelente"
    if val <= 0.5:   return "Muy bueno"
    if val <= 0.6:   return "Bueno"
    if val <= 1.0:   return "Elevado"
    return "Muy elevado"


def _classify_cociente_mo(val: Optional[float]) -> str:
    if val is None:
        return "N/A"
    if val > 4.5:    return "Excelente"
    if val >= 4.1:   return "Muy bueno"
    if val >= 3.7:   return "Bueno"
    if val >= 3.4:   return "Aceptable"
    return "Bajo"
