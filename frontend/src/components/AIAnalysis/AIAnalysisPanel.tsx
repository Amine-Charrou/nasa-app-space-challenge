import React, { useState } from 'react';
import { Card, Button, Select, Slider, Alert, Progress, Badge, Space } from 'antd';
import { RocketOutlined, FireOutlined } from '@ant-design/icons';
import { aiAnalysisService, AIAnalysisRequest, AIAnalysisResult } from '../../services/aiAnalysisService';

const { Option } = Select;

interface AIAnalysisPanelProps {
  bbox: string;
  onAnalysisComplete: (results: AIAnalysisResult) => void;
}

export const AIAnalysisPanel: React.FC<AIAnalysisPanelProps> = ({
  bbox,
  onAnalysisComplete
}) => {
  const [loading, setLoading] = useState(false);
  const [analysisType, setAnalysisType] = useState('comprehensive');
  const [resolution, setResolution] = useState(9);
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState('');

  const handleAnalyzeWithAI = async () => {
    if (!bbox) return;

    setLoading(true);
    setProgress(0);

    try {
      // Simulate progress updates
      const progressSteps = [
        { step: '🔐 Authenticating with NASA Earthdata...', progress: 15 },
        { step: '🛰️ Fetching HLS satellite data...', progress: 30 },
        { step: '🤖 Loading Prithvi-EO foundation model...', progress: 45 },
        { step: '🔍 Running urban pattern analysis...', progress: 65 },
        { step: '🌡️ Predicting LST with Granite model...', progress: 80 },
        { step: '🔥 Detecting urban heat islands...', progress: 95 },
        { step: '💡 Generating AI recommendations...', progress: 100 }
      ];

      for (const { step, progress: prog } of progressSteps) {
        setCurrentStep(step);
        setProgress(prog);
        await new Promise(resolve => setTimeout(resolve, 800));
      }

      const request: AIAnalysisRequest = {
        bbox,
        analysis_type: analysisType,
        resolution
      };

      const results = await aiAnalysisService.analyzeRegion(request);
      onAnalysisComplete(results);

    } catch (error) {
      console.error('AI Analysis failed:', error);
    } finally {
      setLoading(false);
      setProgress(0);
      setCurrentStep('');
    }
  };

  return (
    <Card 
      className="glass-effect interactive-element"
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
          <RocketOutlined style={{ color: '#1890ff', fontSize: '20px' }} className="floating" />
          <span style={{ fontSize: '16px', fontWeight: 'bold' }}>NASA AI Analysis</span>
          <Badge count="🚀" style={{ 
            backgroundColor: '#52c41a',
            boxShadow: '0 2px 8px rgba(82, 196, 26, 0.3)'
          }} />
        </div>
      }
      style={{ 
        marginBottom: 16,
        background: 'linear-gradient(135deg, rgba(24, 144, 255, 0.05) 0%, rgba(114, 46, 209, 0.05) 100%)',
        border: '1px solid rgba(24, 144, 255, 0.2)'
      }}
    >
      <Alert
        message="🛰️ Powered by NASA Foundation Models"
        description="Using Prithvi-EO-1.0-100M and Granite LST models from IBM-NASA collaboration"
        type="info"
        showIcon
        style={{ 
          marginBottom: 16,
          background: 'linear-gradient(135deg, rgba(24, 144, 255, 0.1) 0%, rgba(24, 144, 255, 0.05) 100%)',
          border: '1px solid rgba(24, 144, 255, 0.2)',
          borderRadius: '8px'
        }}
      />

      <Space direction="vertical" style={{ width: '100%' }} size="middle">
        <div>
          <label style={{ 
            fontWeight: 'bold', 
            color: '#2c3e50',
            fontSize: '14px',
            marginBottom: '8px',
            display: 'block'
          }}>
            🎯 Analysis Type:
          </label>
          <Select
            value={analysisType}
            onChange={setAnalysisType}
            style={{ width: '100%' }}
            className="interactive-element"
          >
            <Option value="comprehensive">🌍 Comprehensive Analysis</Option>
            <Option value="heat_only">🔥 Heat Islands Only</Option>
            <Option value="vegetation">🌿 Vegetation Analysis</Option>
          </Select>
        </div>

        <div>
          <label style={{ 
            fontWeight: 'bold', 
            color: '#2c3e50',
            fontSize: '14px',
            marginBottom: '8px',
            display: 'block'
          }}>
            🎛️ H3 Resolution: <span style={{ color: '#1890ff' }}>{resolution}</span>
          </label>
          <Slider
            min={7}
            max={11}
            value={resolution}
            onChange={setResolution}
            marks={{
              7: { style: { color: '#666', fontSize: '12px' }, label: '🏙️ City' },
              9: { style: { color: '#666', fontSize: '12px' }, label: '🏘️ District' },
              11: { style: { color: '#666', fontSize: '12px' }, label: '🏠 Block' }
            }}
            style={{ marginTop: 8 }}
            trackStyle={{ background: 'linear-gradient(90deg, #1890ff, #722ed1)' }}
            handleStyle={{ 
              borderColor: '#1890ff',
              boxShadow: '0 2px 8px rgba(24, 144, 255, 0.3)'
            }}
          />
        </div>

        {loading && (
          <div className="loading-glow" style={{ 
            padding: '16px',
            background: 'linear-gradient(135deg, rgba(24, 144, 255, 0.1) 0%, rgba(114, 46, 209, 0.1) 100%)',
            borderRadius: '12px',
            border: '1px solid rgba(24, 144, 255, 0.2)'
          }}>
            <Progress 
              percent={progress} 
              status="active" 
              strokeColor={{
                '0%': '#667eea',
                '50%': '#764ba2',
                '100%': '#f093fb',
              }}
              trailColor="rgba(24, 144, 255, 0.1)"
              style={{ marginBottom: '12px' }}
            />
            <div style={{ 
              fontSize: '13px', 
              color: '#2c3e50',
              textAlign: 'center',
              fontWeight: '500',
              background: 'rgba(255, 255, 255, 0.7)',
              padding: '8px 12px',
              borderRadius: '8px',
              backdropFilter: 'blur(10px)'
            }}>
              {currentStep}
            </div>
          </div>
        )}

        <Button
          type="primary"
          icon={<RocketOutlined />}
          onClick={handleAnalyzeWithAI}
          loading={loading}
          block
          size="large"
          className={`nasa-ai-button ${loading ? 'loading-pulse' : ''}`}
          style={{ 
            background: loading ? 'rgba(24, 144, 255, 0.8)' : 'var(--primary-gradient)',
            border: 'none',
            height: '48px',
            fontSize: '16px',
            fontWeight: '600'
          }}
        >
          {loading ? '🚀 Running NASA AI Analysis...' : '🚀 Analyze with NASA AI'}
        </Button>

        <div style={{ 
          marginTop: 12, 
          fontSize: '11px', 
          color: '#666',
          textAlign: 'center',
          lineHeight: '1.6',
          background: 'rgba(255, 255, 255, 0.5)',
          padding: '12px',
          borderRadius: '8px',
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.2)'
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', textAlign: 'left' }}>
            <div>🤖 <strong>Models:</strong> Prithvi-EO-1.0-100M, Granite LST</div>
            <div>🛰️ <strong>Data:</strong> HLS, MODIS, WorldPop</div>
            <div>⚡ <strong>Processing:</strong> ~30 seconds</div>
            <div>🎯 <strong>Accuracy:</strong> &lt;1.7°C LST error</div>
          </div>
        </div>
      </Space>
    </Card>
  );
};
