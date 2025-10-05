import React from 'react';
import { Card, Row, Col, Statistic, Tag, List, Progress, Badge } from 'antd';
import { FireOutlined, EnvironmentOutlined, RobotOutlined, BulbOutlined } from '@ant-design/icons';
import { AIAnalysisResult } from '../../services/aiAnalysisService';

interface AIResultsDisplayProps {
  results: AIAnalysisResult;
}

export const AIResultsDisplay: React.FC<AIResultsDisplayProps> = ({ results }) => {
  const getIntensityColor = (intensity: number) => {
    if (intensity > 0.7) return '#ff4d4f';
    if (intensity > 0.4) return '#faad14';
    return '#52c41a';
  };

  const getPriorityColor = (priority: number) => {
    if (priority > 0.8) return 'red';
    if (priority > 0.6) return 'orange';
    return 'blue';
  };

  return (
    <div>
      {/* AI Analysis Summary */}
      <Card 
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <RobotOutlined style={{ color: '#1890ff' }} />
            AI Analysis Results
            <Badge count="NEW" style={{ backgroundColor: '#52c41a' }} />
          </div>
        }
        style={{ marginBottom: 16 }}
        size="small"
      >
        <Row gutter={[8, 8]}>
          <Col span={12}>
            <Statistic
              title="Hexagons"
              value={results.hexagons_analyzed}
              prefix={<EnvironmentOutlined />}
              valueStyle={{ fontSize: '16px' }}
            />
          </Col>
          <Col span={12}>
            <Statistic
              title="Heat Islands"
              value={results.hotspots_detected}
              prefix={<FireOutlined style={{ color: '#ff4d4f' }} />}
              valueStyle={{ fontSize: '16px' }}
            />
          </Col>
          <Col span={12}>
            <Statistic
              title="Recommendations"
              value={results.recommendations_generated}
              prefix={<BulbOutlined style={{ color: '#52c41a' }} />}
              valueStyle={{ fontSize: '16px' }}
            />
          </Col>
          <Col span={12}>
            <Statistic
              title="Avg UHI"
              value={results.avg_uhi_intensity}
              precision={2}
              valueStyle={{ 
                color: getIntensityColor(results.avg_uhi_intensity),
                fontSize: '16px'
              }}
            />
          </Col>
        </Row>

        <div style={{ marginTop: 12 }}>
          <div style={{ marginBottom: 6, fontSize: '12px', fontWeight: 'bold' }}>
            🤖 NASA AI Models Used:
          </div>
          {results.models_used.map(model => (
            <Tag key={model} color="blue" style={{ marginBottom: 4, fontSize: '10px' }}>
              {model}
            </Tag>
          ))}
        </div>
      </Card>

      {/* Top Recommendations */}
      <Card 
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BulbOutlined style={{ color: '#52c41a' }} />
            AI Recommendations
          </div>
        }
        style={{ marginBottom: 16 }}
        size="small"
      >
        <List
          itemLayout="vertical"
          size="small"
          dataSource={results.results.top_recommendations}
          renderItem={(item: any) => (
            <List.Item
              style={{ padding: '8px 0' }}
              extra={
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: '10px', color: '#666', marginBottom: 4 }}>
                    AI Confidence
                  </div>
                  <Progress 
                    type="circle" 
                    size={40}
                    percent={Math.round(item.ai_confidence * 100)}
                    strokeColor={getIntensityColor(item.ai_confidence)}
                    format={() => `${Math.round(item.ai_confidence * 100)}%`}
                  />
                </div>
              }
            >
              <List.Item.Meta
                title={
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '14px' }}>
                    {item.type === 'heat_relief_urgent' ? '🚨' : 
                     item.type === 'green_infrastructure' ? '🌿' : '🏥'}
                    {item.title}
                    <Tag color={getPriorityColor(item.priority_score)} style={{ fontSize: '10px' }}>
                      P: {item.priority_score.toFixed(1)}
                    </Tag>
                  </div>
                }
                description={
                  <div style={{ fontSize: '12px' }}>
                    <div style={{ marginBottom: 4 }}>{item.description}</div>
                    <div style={{ color: '#666', fontSize: '10px' }}>
                      📅 {item.timeline} | 💰 {item.estimated_cost} | 🏛️ {item.department}
                    </div>
                  </div>
                }
              />
              <div style={{ fontSize: '11px', marginTop: 4 }}>
                <div><strong>🎯 Intervention:</strong> {item.intervention}</div>
                <div style={{ marginTop: 2, color: '#666' }}>
                  <strong>📈 Impact:</strong> {item.expected_impact}
                </div>
              </div>
            </List.Item>
          )}
        />
      </Card>
    </div>
  );
};
