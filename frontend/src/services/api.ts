import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
});

export interface HexData {
  h3_index: string;
  lat: number;
  lon: number;
  lst_day?: number;
  ndvi?: number;
  population?: number;
  heat_risk_score?: number;
}

class ApiService {
  async getHexData(bbox: string, layer: string = 'heat', limit: number = 1000): Promise<HexData[]> {
    try {
      const response = await api.get('/api/hexagons/', {
        params: { bbox, layer, limit }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching hex data:', error);
      return [];
    }
  }

  async getHotspots(bbox: string, metric: string = 'heat_risk_score', limit: number = 10) {
    try {
      const response = await api.get('/api/hotspots/', {
        params: { bbox, metric, limit }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching hotspots:', error);
      return [];
    }
  }

  async getInterventions(status: string = 'all', limit: number = 100) {
    try {
      const response = await api.get('/api/interventions/', {
        params: { status, limit }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching interventions:', error);
      return [];
    }
  }

  async approveIntervention(interventionId: number) {
    try {
      const response = await api.post(`/api/interventions/${interventionId}/approve`);
      return response.data;
    } catch (error) {
      console.error('Error approving intervention:', error);
      throw error;
    }
  }
}

export const apiService = new ApiService();
