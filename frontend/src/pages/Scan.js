import React, { useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FaSearch, FaNetworkWired } from 'react-icons/fa';
import { Button, Container, Card, Badge, LoadingSpinner } from '../styles/Global';
import { scanAPI, deviceAPI } from '../services/api';

const ScanContainer = styled.div`
  padding: 40px 20px;
  background: linear-gradient(135deg, #0a0e27 0%, #16213e 100%);
  min-height: 100vh;
`;

const PageTitle = styled.h1`
  color: #00d4ff;
  font-size: 2.5rem;
  margin-bottom: 40px;
  text-align: center;
`;

const ScanForm = styled(Card)`
  max-width: 600px;
  margin: 0 auto 50px;
`;

const FormGroup = styled.div`
  margin-bottom: 25px;
  
  &:last-child {
    margin-bottom: 0;
  }
`;

const Label = styled.label`
  display: block;
  color: #00d4ff;
  font-weight: 600;
  margin-bottom: 8px;
  font-size: 0.95rem;
`;

const Input = styled.input`
  width: 100%;
  padding: 12px 15px;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 212, 255, 0.3);
  border-radius: 8px;
  color: white;
  font-size: 1rem;
  transition: all 0.3s ease;
  
  &:focus {
    outline: none;
    border-color: rgba(0, 212, 255, 0.8);
    box-shadow: 0 0 15px rgba(0, 212, 255, 0.2);
  }
  
  &::placeholder {
    color: rgba(255, 255, 255, 0.4);
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 12px 15px;
  background: rgba(0, 0, 0, 0.3);
  border: 1px solid rgba(0, 212, 255, 0.3);
  border-radius: 8px;
  color: white;
  font-size: 1rem;
  transition: all 0.3s ease;
  cursor: pointer;
  
  &:focus {
    outline: none;
    border-color: rgba(0, 212, 255, 0.8);
  }
  
  option {
    background: #16213e;
    color: white;
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 15px;
  justify-content: center;
  
  @media (max-width: 600px) {
    flex-direction: column;
  }
`;

const ResultsContainer = styled.div`
  margin-top: 40px;
`;

const ScanResult = styled(motion.div)`
  margin-bottom: 20px;
  padding: 20px;
  background: rgba(0, 212, 255, 0.05);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: rgba(0, 212, 255, 0.8);
    box-shadow: 0 4px 15px rgba(0, 212, 255, 0.1);
  }
`;

const ScanResultHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
`;

const ScanResultTitle = styled.h3`
  color: #00d4ff;
  margin: 0;
`;

const ScanStatus = styled.span`
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
  background: ${props => {
    switch(props.status) {
      case 'completed': return 'rgba(144, 238, 144, 0.2)';
      case 'running': return 'rgba(255, 215, 0, 0.2)';
      case 'failed': return 'rgba(255, 0, 0, 0.2)';
      default: return 'rgba(0, 212, 255, 0.2)';
    }
  }};
  color: ${props => {
    switch(props.status) {
      case 'completed': return '#90EE90';
      case 'running': return '#FFD700';
      case 'failed': return '#FF0000';
      default: return '#00BFFF';
    }
  }};
`;

const ScanDetails = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
  
  p {
    color: rgba(255, 255, 255, 0.7);
    margin: 5px 0;
    font-size: 0.9rem;
    
    strong {
      color: #00d4ff;
    }
  }
`;

const Scan = () => {
  const [scanType, setScanType] = useState('network');
  const [target, setTarget] = useState('');
  const [ports, setPorts] = useState('');
  const [aggressiveness, setAggressiveness] = useState('quick');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResults, setScanResults] = useState([]);

  const handleStartScan = async () => {
    if (!target.trim()) {
      alert('Please enter a target');
      return;
    }

    setIsScanning(true);
    const resultId = `scan-${Date.now()}`;
    
    setScanResults(prev => [{
      id: resultId,
      type: scanType,
      target: target,
      status: 'running',
      startTime: new Date(),
      results: null,
    }, ...prev]);

    try {
      let response;
      if (scanType === 'network') {
        response = await scanAPI.scanNetwork(target, aggressiveness, ports || undefined);
      } else {
        response = await scanAPI.scanDevice(target, aggressiveness);
      }

      // Poll for results
      const pollResults = async () => {
        const scanCheck = await scanAPI.getScan(response.data.id);
        
        setScanResults(prev =>
          prev.map(r =>
            r.id === resultId
              ? {
                  ...r,
                  status: scanCheck.data.status,
                  results: scanCheck.data.results,
                  endTime: scanCheck.data.status !== 'running' ? new Date() : undefined,
                }
              : r
          )
        );

        if (scanCheck.data.status !== 'running') {
          return;
        }

        // Poll again in 2 seconds
        setTimeout(pollResults, 2000);
      };

      setTimeout(pollResults, 1000);
    } catch (error) {
      console.error('Scan error:', error);
      setScanResults(prev =>
        prev.map(r =>
          r.id === resultId
            ? {
                ...r,
                status: 'failed',
                error: error.message,
                endTime: new Date(),
              }
            : r
        )
      );
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <ScanContainer>
      <Container>
        <PageTitle>
          <FaSearch style={{ marginRight: '15px' }} />
          Network Scanner
        </PageTitle>

        {/* Scan Form */}
        <ScanForm>
          <FormGroup>
            <Label>Scan Type</Label>
            <Select value={scanType} onChange={(e) => setScanType(e.target.value)}>
              <option value="network">Network Range (CIDR)</option>
              <option value="device">Single Device (IP)</option>
            </Select>
          </FormGroup>

          <FormGroup>
            <Label>
              {scanType === 'network' ? 'Network Range (e.g., 192.168.1.0/24)' : 'Target IP Address'}
            </Label>
            <Input
              type="text"
              placeholder={scanType === 'network' ? '192.168.1.0/24' : '192.168.1.1'}
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              disabled={isScanning}
            />
          </FormGroup>

          <FormGroup>
            <Label>Scan Aggressiveness</Label>
            <Select value={aggressiveness} onChange={(e) => setAggressiveness(e.target.value)} disabled={isScanning}>
              <option value="quick">Quick Scan (Common Ports)</option>
              <option value="full">Full Scan (All Ports)</option>
            </Select>
          </FormGroup>

          {scanType === 'network' && (
            <FormGroup>
              <Label>Custom Ports (optional)</Label>
              <Input
                type="text"
                placeholder="22,80,443,8080 or leave empty for default"
                value={ports}
                onChange={(e) => setPorts(e.target.value)}
                disabled={isScanning}
              />
            </FormGroup>
          )}

          <ButtonGroup>
            <Button
              size="large"
              onClick={handleStartScan}
              disabled={isScanning || !target.trim()}
              style={{ flex: 1 }}
            >
              {isScanning ? (
                <>
                  <LoadingSpinner style={{ marginRight: '10px' }} />
                  Scanning...
                </>
              ) : (
                <>
                  <FaNetworkWired style={{ marginRight: '10px' }} />
                  Start Scan
                </>
              )}
            </Button>
          </ButtonGroup>
        </ScanForm>

        {/* Scan Results */}
        {scanResults.length > 0 && (
          <ResultsContainer>
            <h2 style={{ color: '#00d4ff', marginBottom: '20px' }}>
              Scan Results ({scanResults.length})
            </h2>
            {scanResults.map((result) => (
              <ScanResult
                key={result.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
              >
                <ScanResultHeader>
                  <ScanResultTitle>{result.target}</ScanResultTitle>
                  <ScanStatus status={result.status}>
                    {result.status === 'running' && <LoadingSpinner style={{ marginRight: '8px' }} />}
                    {result.status.charAt(0).toUpperCase() + result.status.slice(1)}
                  </ScanStatus>
                </ScanResultHeader>

                <ScanDetails>
                  <p><strong>Type:</strong> {result.type === 'network' ? 'Network' : 'Device'}</p>
                  <p><strong>Started:</strong> {result.startTime.toLocaleTimeString()}</p>
                  {result.endTime && (
                    <p><strong>Duration:</strong> {Math.round((result.endTime - result.startTime) / 1000)}s</p>
                  )}
                  {result.error && (
                    <p style={{ color: '#FF0000' }}><strong>Error:</strong> {result.error}</p>
                  )}
                </ScanDetails>

                {result.results && result.status === 'completed' && (
                  <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid rgba(0, 212, 255, 0.2)' }}>
                    <p style={{ color: '#00d4ff', fontSize: '0.9rem' }}>
                      <strong>
                        {scanType === 'network'
                          ? `${Object.keys(result.results.hosts || {}).length} devices found`
                          : `${result.results[result.target]?.open_ports?.length || 0} open ports detected`}
                      </strong>
                    </p>
                  </div>
                )}
              </ScanResult>
            ))}
          </ResultsContainer>
        )}
      </Container>
    </ScanContainer>
  );
};

export default Scan;
