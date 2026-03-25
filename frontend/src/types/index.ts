export interface Patient {
  id: number
  name: string
  age?: number
  sex?: string
  activity_level?: string
  goal?: string
  created_at?: string
}

export interface MeasurementItem {
  label: string
  unit: string
  value?: number
  adjusted?: number
  diff?: number
  score_z?: number
}

export interface BodyMass {
  label: string
  kg?: number
  percentage?: number
  kg_adjusted?: number
  color: string
  score_z?: number
  diff?: number
}

export interface Somatotype {
  endo?: number
  meso?: number
  ecto?: number
  x?: number
  y?: number
  prev_x?: number
  prev_y?: number
  endo_prev?: number
  meso_prev?: number
  ecto_prev?: number
}

export interface Classifications {
  sex?: string
  activity?: string
  tejido_adiposo?: { percentage: number; rating: string }
  tejido_muscular?: { percentage: number; rating: string }
  cociente_adiposo_muscular?: { value: number; rating: string }
  cociente_muscular_oseo?: { value: number; rating: string }
  suma_pliegues?: number
}

export interface AdditionalData {
  imc?: number
  suma_6_pliegues?: number
  indice_musculo_oseo?: number
  indice_adiposo_muscular?: number
  bsa?: number
  bsa_bm?: number
  talla_sentado_talla?: number
}

export interface MeasurementRecord {
  id: number
  patient_id: number
  measurement_date: string
  measurement_number?: number
  data: {
    basic_info: {
      name?: string
      age?: number
      measurement_date?: string
      measurement_number?: number
    }
    basic_measurements: Record<string, MeasurementItem>
    diameters: Record<string, MeasurementItem>
    perimeters: Record<string, MeasurementItem>
    skinfolds: Record<string, MeasurementItem>
    body_masses: Record<string, BodyMass>
    somatotype: Somatotype
    classifications: Classifications
    additional_data: AdditionalData
  }
  created_at?: string
}
