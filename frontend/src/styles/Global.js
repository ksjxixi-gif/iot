import styled from 'styled-components';

export const Container = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
`;

export const Button = styled.button`
  padding: ${props => props.size === 'large' ? '14px 28px' : '10px 20px'};
  background: linear-gradient(135deg, #00d4ff, #0099cc);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(0, 212, 255, 0.3);
  
  &:hover {
    box-shadow: 0 6px 20px rgba(0, 212, 255, 0.5);
    transform: translateY(-2px);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

export const Card = styled.div`
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 12px;
  padding: 24px;
  backdrop-filter: blur(10px);
  transition: all 0.3s ease;
  
  &:hover {
    border-color: rgba(0, 212, 255, 0.5);
    box-shadow: 0 8px 32px rgba(0, 212, 255, 0.15);
  }
`;

export const Badge = styled.span`
  display: inline-block;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  
  background: ${props => {
    switch(props.severity) {
      case 'critical': return 'rgba(255, 0, 0, 0.2)';
      case 'high': return 'rgba(255, 107, 0, 0.2)';
      case 'medium': return 'rgba(255, 215, 0, 0.2)';
      case 'low': return 'rgba(144, 238, 144, 0.2)';
      default: return 'rgba(0, 191, 255, 0.2)';
    }
  }};
  
  color: ${props => {
    switch(props.severity) {
      case 'critical': return '#FF0000';
      case 'high': return '#FF6B00';
      case 'medium': return '#FFD700';
      case 'low': return '#90EE90';
      default: return '#00BFFF';
    }
  }};
`;

export const LoadingSpinner = styled.div`
  display: inline-block;
  width: 20px;
  height: 20px;
  border: 3px solid rgba(0, 212, 255, 0.2);
  border-radius: 50%;
  border-top-color: #00d4ff;
  animation: spin 0.8s linear infinite;
  
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;
