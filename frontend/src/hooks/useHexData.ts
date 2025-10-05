import { useState, useEffect, useCallback } from 'react';
import { apiService } from '../services/api';
import { HexagonData } from '../types';

interface UseHexDataOptions {
  bbox?: string;
  layer?: 'heat' | 'green' | 'population';
  limit?: number;
  autoFetch?: boolean;
}

interface UseHexDataReturn {
  hexData: HexagonData[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  setBbox: (bbox: string) => void;
  setLayer: (layer: 'heat' | 'green' | 'population') => void;
}

export const useHexData = (options: UseHexDataOptions = {}): UseHexDataReturn => {
  const {
    bbox = '',
    layer = 'heat',
    limit = 1000,
    autoFetch = true
  } = options;

  const [hexData, setHexData] = useState<HexagonData[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentBbox, setCurrentBbox] = useState(bbox);
  const [currentLayer, setCurrentLayer] = useState(layer);

  const fetchHexData = useCallback(async () => {
    if (!currentBbox) {
      setHexData([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const data = await apiService.getHexData(currentBbox, currentLayer, limit);
      setHexData(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch hex data';
      setError(errorMessage);
      console.error('Error fetching hex data:', err);
    } finally {
      setLoading(false);
    }
  }, [currentBbox, currentLayer, limit]);

  const refetch = useCallback(async () => {
    await fetchHexData();
  }, [fetchHexData]);

  const setBbox = useCallback((newBbox: string) => {
    setCurrentBbox(newBbox);
  }, []);

  const setLayer = useCallback((newLayer: 'heat' | 'green' | 'population') => {
    setCurrentLayer(newLayer);
  }, []);

  // Auto-fetch when dependencies change
  useEffect(() => {
    if (autoFetch && currentBbox) {
      fetchHexData();
    }
  }, [fetchHexData, autoFetch, currentBbox]);

  // Update internal state when props change
  useEffect(() => {
    if (bbox !== currentBbox) {
      setCurrentBbox(bbox);
    }
  }, [bbox, currentBbox]);

  useEffect(() => {
    if (layer !== currentLayer) {
      setCurrentLayer(layer);
    }
  }, [layer, currentLayer]);

  return {
    hexData,
    loading,
    error,
    refetch,
    setBbox,
    setLayer
  };
};