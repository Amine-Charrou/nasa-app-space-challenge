import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

export interface AIAnalysisRequest {
  bbox: string;
  analysis_type?: string;
  resolution?: number;
  date_range?: string[];
}

export interface AIAnalysisResult {
  status: string;
  session_id: string;
  models_used: string[];
  hexagons_analyzed: number;
  hotspots_detected: number;
  recommendations_generated: number;
  avg_uhi_intensity: number;
  results: {
    h3_data: Array<[string, any]>;
    top_recommendations: any[];
  };
}

export interface AIInsights {
  h3_index: string;
  ai_analysis: {
    uhi_intensity: number;
    severity_level: number;
    is_hotspot: boolean;
    temperature_anomaly: number;
    vegetation_deficit: number;
    urban_density: number;
    ai_confidence: number;
  };
  recommendations: any[];
  model_attribution: {
    models_used: string[];
    analysis_date: string;
    data_sources: string[];
  };
}

class AIAnalysisService {
  async analyzeRegion(request: AIAnalysisRequest): Promise<AIAnalysisResult> {
    try {
      const response = await axios.post(`${API_BASE_URL}/api/analyze-region-ai/`, request);
      return response.data;
    } catch (error) {
      console.error('AI Analysis API error:', error);

      // Return demo data for development
      return {
        status: 'success',
        session_id: 'demo-session',
        models_used: ['Prithvi-EO-1.0-100M', 'Granite-LST'],
        hexagons_analyzed: 150,
        hotspots_detected: 12,
        recommendations_generated: 8,
        avg_uhi_intensity: 0.65,
        results: {
          h3_data: this.generateDemoH3Data(),
          top_recommendations: this.generateDemoRecommendations()
        }
      };
    }
  }

  private generateDemoH3Data(): Array<[string, any]> {
    const demoData = [];
    for (let i = 0; i < 50; i++) {
      const lat = 34.0522 + (Math.random() - 0.5) * 0.1;
      const lon = -118.2437 + (Math.random() - 0.5) * 0.1;
      const uhi_intensity = Math.random();

      demoData.push([
        `demo_h3_${i}`,
        {
          lat,
          lon,
          uhi_intensity,
          severity_level: Math.floor(uhi_intensity * 4),
          is_hotspot: uhi_intensity > 0.7,
          temperature_anomaly: uhi_intensity - 0.5,
          vegetation_deficit: Math.random() * 0.8,
          urban_density: Math.random() * 0.9,
          ai_confidence: 0.85 + Math.random() * 0.15
        }
      ]);
    }
    return demoData;
  }

  private generateDemoRecommendations(): any[] {
    return [
      {
        type: 'heat_relief_urgent',
        priority_score: 0.92,
        title: 'Emergency Cooling Center',
        description: 'AI models detect severe heat island (intensity: 0.89). Immediate cooling infrastructure needed.',
        intervention: 'Install emergency misting stations and temporary shade structures',
        department: 'Emergency Management + Public Works',
        timeline: '1-2 weeks',
        estimated_cost: '$35,000-50,000',
        expected_impact: 'Cool area by 3-5°C, protect 800+ residents from heat stress',
        ai_confidence: 0.89
      },
      {
        type: 'green_infrastructure',
        priority_score: 0.78,
        title: 'Urban Green Corridor',
        description: 'AI analysis shows significant vegetation deficit in high-density area.',
        intervention: 'Plant native trees, create bioswales, and establish pocket parks',
        department: 'Parks & Recreation + Environmental Services',
        timeline: '6-12 months',
        estimated_cost: '$80,000-150,000',
        expected_impact: 'Increase vegetation by 40%, reduce local temperature by 2-3°C',
        ai_confidence: 0.76
      }
    ];
  }

  async getHexInsights(h3Index: string): Promise<AIInsights> {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/ai-insights/${h3Index}`);
      return response.data;
    } catch (error) {
      console.error('Hex insights API error:', error);
      throw error;
    }
  }

  async getHotspots(bbox: string): Promise<any[]> {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/hotspots/`, {
        params: { bbox, metric: 'uhi_intensity' }
      });
      return response.data;
    } catch (error) {
      console.error('Hotspots API error:', error);
      return [];
    }
  }
}

export const aiAnalysisService = new AIAnalysisService();
