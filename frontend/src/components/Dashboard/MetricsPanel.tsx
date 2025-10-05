import React from 'react';
import { Card, Statistic, Row, Col } from 'antd';
import { FireOutlined, EnvironmentOutlined, MedicineBoxOutlined, TeamOutlined } from '@ant-design/icons';

interface MetricsPanelProps {
  totalHotspots: number;
  avgHeatRisk: number;
  population: number;
  interventionsNeeded: number;
}

export const MetricsPanel: React.FC<MetricsPanelProps> = ({
  totalHotspots,
  avgHeatRisk,
  population,
  interventionsNeeded
}) => {
  const getRiskLevel = (risk: number) => {
    if (risk > 0.6) return { level: 'HIGH', color: '#ff4d4f', bgColor: 'rgba(255, 77, 79, 0.1)' };
    if (risk > 0.3) return { level: 'MEDIUM', color: '#faad14', bgColor: 'rgba(250, 173, 20, 0.1)' };
    return { level: 'LOW', color: '#3f8600', bgColor: 'rgba(63, 134, 0, 0.1)' };
  };

  const riskLevel = getRiskLevel(avgHeatRisk);

  return (
    <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
      <Col xs={24} sm={12} lg={6}>
        <Card 
          className="interactive-element enhanced-hover metric-card"
          style={{ 
            background: 'linear-gradient(135deg, rgba(255, 77, 79, 0.1) 0%, rgba(255, 77, 79, 0.05) 100%)',
            border: '1px solid rgba(255, 77, 79, 0.2)'
          }}
          hoverable
        >
          <Statistic
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <FireOutlined style={{ color: '#ff4d4f', fontSize: '18px' }} />
                <span style={{ fontSize: '14px', fontWeight: 600 }}>Heat Islands Detected</span>
              </div>
            }
            value={totalHotspots}
            valueStyle={{ 
              color: '#ff4d4f',
              fontSize: '28px',
              fontWeight: 'bold'
            }}
            suffix={
              <span style={{ fontSize: '12px', color: '#666', marginLeft: 4 }}>
                {totalHotspots === 1 ? 'hotspot' : 'hotspots'}
              </span>
            }
          />
        </Card>
      </Col>
      
      <Col xs={24} sm={12} lg={6}>
        <Card 
          className="interactive-element enhanced-hover metric-card"
          style={{ 
            background: `linear-gradient(135deg, ${riskLevel.bgColor} 0%, rgba(255, 255, 255, 0.1) 100%)`,
            border: `1px solid ${riskLevel.color}40`
          }}
          hoverable
        >
          <Statistic
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span style={{ fontSize: '18px' }}>🌡️</span>
                <span style={{ fontSize: '14px', fontWeight: 600 }}>Avg Heat Risk Score</span>
              </div>
            }
            value={avgHeatRisk}
            precision={2}
            valueStyle={{ 
              color: riskLevel.color,
              fontSize: '28px',
              fontWeight: 'bold'
            }}
            suffix={
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', marginLeft: 8 }}>
                <span style={{ fontSize: '12px', color: '#666' }}>/ 1.0</span>
                <span style={{ 
                  fontSize: '10px', 
                  color: riskLevel.color, 
                  fontWeight: 'bold',
                  background: riskLevel.bgColor,
                  padding: '2px 6px',
                  borderRadius: '8px'
                }}>
                  {riskLevel.level}
                </span>
              </div>
            }
          />
        </Card>
      </Col>
      
      <Col xs={24} sm={12} lg={6}>
        <Card 
          className="interactive-element enhanced-hover metric-card"
          style={{ 
            background: 'linear-gradient(135deg, rgba(24, 144, 255, 0.1) 0%, rgba(24, 144, 255, 0.05) 100%)',
            border: '1px solid rgba(24, 144, 255, 0.2)'
          }}
          hoverable
        >
          <Statistic
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <TeamOutlined style={{ color: '#1890ff', fontSize: '18px' }} />
                <span style={{ fontSize: '14px', fontWeight: 600 }}>Population at Risk</span>
              </div>
            }
            value={population.toLocaleString()}
            valueStyle={{ 
              color: '#1890ff',
              fontSize: '24px',
              fontWeight: 'bold'
            }}
            suffix={
              <span style={{ fontSize: '12px', color: '#666', marginLeft: 4 }}>
                people
              </span>
            }
          />
        </Card>
      </Col>
      
      <Col xs={24} sm={12} lg={6}>
        <Card 
          className="interactive-element enhanced-hover metric-card"
          style={{ 
            background: 'linear-gradient(135deg, rgba(82, 196, 26, 0.1) 0%, rgba(82, 196, 26, 0.05) 100%)',
            border: '1px solid rgba(82, 196, 26, 0.2)'
          }}
          hoverable
        >
          <Statistic
            title={
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <MedicineBoxOutlined style={{ color: '#52c41a', fontSize: '18px' }} />
                <span style={{ fontSize: '14px', fontWeight: 600 }}>AI Recommendations</span>
              </div>
            }
            value={interventionsNeeded}
            valueStyle={{ 
              color: '#52c41a',
              fontSize: '28px',
              fontWeight: 'bold'
            }}
            suffix={
              <span style={{ fontSize: '12px', color: '#666', marginLeft: 4 }}>
                {interventionsNeeded === 1 ? 'action' : 'actions'}
              </span>
            }
          />
        </Card>
      </Col>
    </Row>
  );
};
