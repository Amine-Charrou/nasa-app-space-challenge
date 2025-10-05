import React from 'react';
import { Select, Space, Tooltip } from 'antd';
import { InfoCircleOutlined } from '@ant-design/icons';

const { Option } = Select;

interface LayerControlsProps {
  selectedLayer: 'heat' | 'green' | 'population';
  onLayerChange: (layer: 'heat' | 'green' | 'population') => void;
  className?: string;
}

export const LayerControls: React.FC<LayerControlsProps> = ({
  selectedLayer,
  onLayerChange,
  className = ''
}) => {
  const layerInfo = {
    heat: {
      title: 'Heat Risk Analysis',
      description: 'NASA AI-powered urban heat island detection using Prithvi-EO and Granite LST models',
      icon: '🔥'
    },
    green: {
      title: 'Vegetation Analysis',
      description: 'Green space coverage and vegetation health assessment',
      icon: '🌿'
    },
    population: {
      title: 'Population Density',
      description: 'Population distribution and health risk assessment',
      icon: '👥'
    }
  };

  return (
    <div className={`layer-controls ${className}`}>
      <Space direction="vertical" size="small">
        <div style={{ 
          fontSize: '13px', 
          fontWeight: 'bold', 
          color: '#2c3e50',
          textAlign: 'center',
          marginBottom: '4px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px'
        }}>
          🗺️ Map Layer
          <Tooltip title={layerInfo[selectedLayer].description} placement="bottom">
            <InfoCircleOutlined style={{ color: '#1890ff', fontSize: '12px' }} />
          </Tooltip>
        </div>
        
        <Select
          value={selectedLayer}
          onChange={onLayerChange}
          size="small"
          style={{ 
            width: 160,
            borderRadius: '8px'
          }}
          className="interactive-element"
        >
          <Option value="heat">
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              🔥 Heat Risk
            </span>
          </Option>
          <Option value="green">
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              🌿 Vegetation
            </span>
          </Option>
          <Option value="population">
            <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              👥 Population
            </span>
          </Option>
        </Select>

        <div style={{
          fontSize: '10px',
          color: '#666',
          textAlign: 'center',
          padding: '4px 8px',
          background: 'rgba(255, 255, 255, 0.7)',
          borderRadius: '6px',
          marginTop: '4px'
        }}>
          {layerInfo[selectedLayer].icon} {layerInfo[selectedLayer].title}
        </div>
      </Space>
    </div>
  );
};