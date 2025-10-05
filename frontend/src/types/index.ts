export interface HexagonData {
  h3_index: string;
  lat: number;
  lon: number;
  lst_day?: number;
  lst_night?: number;
  ndvi?: number;
  population?: number;
  pop_density?: number;
  heat_risk_score?: number;
  green_deficit_score?: number;
  health_priority_score?: number;
}

export interface AIAnalysisData {
  h3_index: string;
  uhi_intensity: number;
  severity_level: number;
  is_hotspot: boolean;
  temperature_anomaly: number;
  vegetation_deficit: number;
  urban_density: number;
  ai_confidence: number;
}

export interface Recommendation {
  id: number;
  h3_index: string;
  type: 'heat_relief' | 'green_space' | 'health_facility';
  title: string;
  description: string;
  priority_score: number;
  estimated_beneficiaries: number;
  estimated_cost: string;
  expected_impact: string;
  department: string;
  timeline: string;
  status: 'proposed' | 'approved' | 'in_progress' | 'completed';
  ai_confidence?: number;
}

export interface MapLayer {
  name: string;
  type: 'heat' | 'green' | 'population';
  visible: boolean;
  color: string;
}

export interface AnalysisSession {
  session_id: string;
  bbox: string;
  analysis_type: string;
  status: 'running' | 'completed' | 'failed';
  hexagons_processed: number;
  hotspots_detected: number;
  recommendations_generated: number;
  started_at: string;
  completed_at?: string;
}
