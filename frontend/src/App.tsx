import React, { useState, useEffect } from 'react';
import { Layout, Row, Col, Card, Button, message, Switch, Tooltip } from 'antd';
import { RocketOutlined, BulbOutlined, BulbFilled } from '@ant-design/icons';
import { HexMap } from './components/Map/HexMap';
import { MetricsPanel } from './components/Dashboard/MetricsPanel';
import { AIAnalysisPanel } from './components/AIAnalysis/AIAnalysisPanel';
import { AIResultsDisplay } from './components/Dashboard/AIResultsDisplay';
import { aiAnalysisService, AIAnalysisResult } from './services/aiAnalysisService';
import 'antd/dist/reset.css';
import 'leaflet/dist/leaflet.css';
import './App.css';

const { Header, Content, Sider } = Layout;

interface HexData {
  h3_index: string;
  lat: number;
  lon: number;
  uhi_intensity: number;
  severity_level: number;
  is_hotspot: boolean;
}

function App() {
  const [selectedBbox, setSelectedBbox] = useState<string>('');
  const [hexData, setHexData] = useState<HexData[]>([]);
  const [selectedLayer, setSelectedLayer] = useState<'heat' | 'green' | 'population'>('heat');
  const [aiResults, setAiResults] = useState<AIAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(false);

  // Demo data for immediate visualization
  useEffect(() => {
    generateDemoData();
  }, []);

  // Theme switching effect
  useEffect(() => {
    const root = document.documentElement;
    if (isDarkTheme) {
      root.style.setProperty('--glass-bg', 'rgba(0, 0, 0, 0.25)');
      root.style.setProperty('--glass-border', 'rgba(255, 255, 255, 0.1)');
      root.classList.add('dark-theme');
    } else {
      root.style.setProperty('--glass-bg', 'rgba(255, 255, 255, 0.25)');
      root.style.setProperty('--glass-border', 'rgba(255, 255, 255, 0.18)');
      root.classList.remove('dark-theme');
    }
  }, [isDarkTheme]);

  const generateDemoData = () => {
    // Generate demo H3 hexagons around Los Angeles for immediate demo
    const demoData: HexData[] = [];
    const centerLat = 34.0522;
    const centerLon = -118.2437;

    for (let i = 0; i < 100; i++) {
      const lat = centerLat + (Math.random() - 0.5) * 0.2;
      const lon = centerLon + (Math.random() - 0.5) * 0.2;

      demoData.push({
        h3_index: `demo_${i}`,
        lat,
        lon,
        uhi_intensity: Math.random(),
        severity_level: Math.floor(Math.random() * 5),
        is_hotspot: Math.random() > 0.8
      });
    }

    setHexData(demoData);
    setSelectedBbox(`${centerLat-0.1},${centerLon-0.1},${centerLat+0.1},${centerLon+0.1}`);
  };

  const handleAnalysisComplete = (results: AIAnalysisResult) => {
    setAiResults(results);

    // Update hex data with AI results
    const newHexData: HexData[] = results.results.h3_data.map(([h3_index, features]) => ({
      h3_index,
      lat: features.lat || 0,
      lon: features.lon || 0,
      uhi_intensity: features.uhi_intensity || 0,
      severity_level: features.severity_level || 0,
      is_hotspot: features.is_hotspot || false
    }));

    setHexData(newHexData);
    message.success(`AI Analysis Complete! Found ${results.hotspots_detected} heat islands`);
  };

  const handleHexClick = (hexIndex: string) => {
    console.log('Clicked hex:', hexIndex);
    // In production, fetch detailed hex data
  };

  const handleMapBoundsChange = (bbox: string) => {
    setSelectedBbox(bbox);
  };

  return (
    <Layout style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)' }}>
      <Header style={{ 
        background: 'transparent', 
        padding: '0 24px',
        height: '64px',
        lineHeight: '64px'
      }}>
        <div className="nasa-header">
          <div className="nasa-logo">
            <RocketOutlined style={{ fontSize: '28px', color: '#1890ff' }} />
            <span className="gradient-text">UrbanHealthHex</span>
            <span className="nasa-badge">
              NASA AI
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div className="nasa-challenge-text">
              🚀 NASA Space Apps Challenge 2025
            </div>
            <Tooltip title={isDarkTheme ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
              <Switch
                checked={isDarkTheme}
                onChange={setIsDarkTheme}
                checkedChildren={<BulbFilled />}
                unCheckedChildren={<BulbOutlined />}
                style={{
                  background: isDarkTheme ? 'var(--primary-gradient)' : '#d9d9d9'
                }}
              />
            </Tooltip>
          </div>
        </div>
      </Header>

      <Layout>
        <Sider width={400} style={{ 
          background: 'transparent', 
          padding: '16px',
          backdropFilter: 'blur(10px)'
        }}>
          <div className="scrollable-content">
            <AIAnalysisPanel 
              bbox={selectedBbox}
              onAnalysisComplete={handleAnalysisComplete}
            />

            {aiResults && (
              <AIResultsDisplay results={aiResults} />
            )}
          </div>
        </Sider>

        <Layout style={{ padding: '16px', background: 'transparent' }}>
          <Content>
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
              <Col span={24}>
                <MetricsPanel 
                  totalHotspots={hexData.filter(h => h.is_hotspot).length}
                  avgHeatRisk={hexData.reduce((sum, h) => sum + h.uhi_intensity, 0) / hexData.length || 0}
                  population={hexData.length * 150} // Estimated population
                  interventionsNeeded={aiResults?.recommendations_generated || 0}
                />
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              <Col span={24}>
                <Card 
                  title={
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: 8,
                      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      backgroundClip: 'text'
                    }}>
                      <span style={{ fontSize: '18px' }}>🗺️</span>
                      Urban Heat Island Analysis - NASA AI Models
                    </div>
                  }
                  className="glass-effect interactive-element"
                  style={{ 
                    height: 'calc(100vh - 200px)',
                    background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%)',
                    border: '1px solid rgba(102, 126, 234, 0.2)'
                  }}
                >
                  <HexMap 
                    hexData={hexData}
                    selectedLayer={selectedLayer}
                    onHexClick={handleHexClick}
                    onBoundsChange={handleMapBoundsChange}
                  />
                </Card>
              </Col>
            </Row>
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );
}

export default App;
