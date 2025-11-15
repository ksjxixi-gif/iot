import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { Badge, Card, Container, LoadingSpinner } from '../styles/Global';
import { vulnerabilityAPI } from '../services/api';

const VulnerabilityContainer = styled.div`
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

const FilterBar = styled.div`
  display: flex;
  gap: 15px;
  margin-bottom: 30px;
  flex-wrap: wrap;
  
  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const FilterButton = styled.button`
  padding: 10px 20px;
  background: ${props => props.active ? 'linear-gradient(135deg, #00d4ff, #0099cc)' : 'rgba(0, 212, 255, 0.1)'};
  color: white;
  border: 1px solid rgba(0, 212, 255, 0.3);
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: rgba(0, 212, 255, 0.8);
  }
`;

const VulnerabilityList = styled.div`
  display: grid;
  gap: 20px;
`;

const VulnerabilityItem = styled(motion(Card))`
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 20px;
  align-items: start;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const VulnContent = styled.div`
  flex: 1;
`;

const VulnTitle = styled.h3`
  color: #00d4ff;
  margin: 0 0 10px 0;
  font-size: 1.2rem;
  line-height: 1.4;
`;

const VulnDescription = styled.p`
  color: rgba(255, 255, 255, 0.7);
  margin: 10px 0;
  line-height: 1.6;
  font-size: 0.95rem;
`;

const VulnMeta = styled.div`
  display: flex;
  gap: 20px;
  margin: 15px 0 10px 0;
  flex-wrap: wrap;
`;

const MetaItem = styled.span`
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.85rem;
  
  strong {
    color: #00d4ff;
  }
`;

const Remediation = styled.div`
  background: rgba(0, 255, 136, 0.05);
  border-left: 3px solid #00ff88;
  padding: 15px;
  margin-top: 15px;
  border-radius: 4px;
`;

const RemediationTitle = styled.p`
  color: #00ff88;
  font-weight: 600;
  margin: 0 0 8px 0;
  font-size: 0.9rem;
`;

const RemediationText = styled.p`
  color: rgba(255, 255, 255, 0.7);
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.5;
`;

const VulnRightPanel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 15px;
  min-width: 150px;
`;

const CVSSScore = styled.div`
  text-align: center;
  padding: 20px;
  background: rgba(0, 0, 0, 0.3);
  border-radius: 8px;
`;

const CVSSValue = styled.div`
  font-size: 2rem;
  font-weight: bold;
  color: ${props => {
    const score = props.score || 0;
    if (score >= 9) return '#FF0000';
    if (score >= 7) return '#FF6B00';
    if (score >= 5) return '#FFD700';
    return '#90EE90';
  }};
`;

const CVSSLabel = styled.div`
  color: rgba(255, 255, 255, 0.6);
  font-size: 0.85rem;
  margin-top: 5px;
`;

const Vulnerabilities = () => {
  const [vulnerabilities, setVulnerabilities] = useState([]);
  const [filteredVulnerabilities, setFilteredVulnerabilities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [severityFilter, setSeverityFilter] = useState('all');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await vulnerabilityAPI.getAll();
        setVulnerabilities(response.data);
        setFilteredVulnerabilities(response.data);
      } catch (error) {
        console.error('Error fetching vulnerabilities:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (severityFilter === 'all') {
      setFilteredVulnerabilities(vulnerabilities);
    } else {
      setFilteredVulnerabilities(
        vulnerabilities.filter(v => v.severity === severityFilter)
      );
    }
  }, [severityFilter, vulnerabilities]);

  if (loading) {
    return (
      <VulnerabilityContainer style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <LoadingSpinner />
      </VulnerabilityContainer>
    );
  }

  const severityCounts = {
    critical: vulnerabilities.filter(v => v.severity === 'critical').length,
    high: vulnerabilities.filter(v => v.severity === 'high').length,
    medium: vulnerabilities.filter(v => v.severity === 'medium').length,
    low: vulnerabilities.filter(v => v.severity === 'low').length,
  };

  return (
    <VulnerabilityContainer>
      <Container>
        <PageTitle>Vulnerabilities</PageTitle>

        <FilterBar>
          <FilterButton
            active={severityFilter === 'all'}
            onClick={() => setSeverityFilter('all')}
          >
            All ({vulnerabilities.length})
          </FilterButton>
          <FilterButton
            active={severityFilter === 'critical'}
            onClick={() => setSeverityFilter('critical')}
            style={{ color: '#FF0000' }}
          >
            Critical ({severityCounts.critical})
          </FilterButton>
          <FilterButton
            active={severityFilter === 'high'}
            onClick={() => setSeverityFilter('high')}
            style={{ color: '#FF6B00' }}
          >
            High ({severityCounts.high})
          </FilterButton>
          <FilterButton
            active={severityFilter === 'medium'}
            onClick={() => setSeverityFilter('medium')}
            style={{ color: '#FFD700' }}
          >
            Medium ({severityCounts.medium})
          </FilterButton>
          <FilterButton
            active={severityFilter === 'low'}
            onClick={() => setSeverityFilter('low')}
            style={{ color: '#90EE90' }}
          >
            Low ({severityCounts.low})
          </FilterButton>
        </FilterBar>

        {filteredVulnerabilities.length > 0 ? (
          <VulnerabilityList>
            {filteredVulnerabilities.map((vuln, index) => (
              <VulnerabilityItem
                key={vuln.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
              >
                <VulnContent>
                  <VulnTitle>{vuln.title}</VulnTitle>
                  {vuln.description && <VulnDescription>{vuln.description}</VulnDescription>}
                  
                  <VulnMeta>
                    {vuln.cve_id && <MetaItem><strong>CVE:</strong> {vuln.cve_id}</MetaItem>}
                    {vuln.affected_port && <MetaItem><strong>Port:</strong> {vuln.affected_port}</MetaItem>}
                    {vuln.affected_service && <MetaItem><strong>Service:</strong> {vuln.affected_service}</MetaItem>}
                    <MetaItem><strong>Detected:</strong> {new Date(vuln.detected_at).toLocaleDateString()}</MetaItem>
                  </VulnMeta>

                  <Badge severity={vuln.severity}>
                    {vuln.severity.toUpperCase()}
                  </Badge>

                  {vuln.remediation && (
                    <Remediation>
                      <RemediationTitle>📋 Remediation Steps:</RemediationTitle>
                      <RemediationText>{vuln.remediation}</RemediationText>
                    </Remediation>
                  )}
                </VulnContent>

                <VulnRightPanel>
                  {vuln.cvss_score && (
                    <CVSSScore>
                      <CVSSValue score={vuln.cvss_score}>
                        {vuln.cvss_score.toFixed(1)}
                      </CVSSValue>
                      <CVSSLabel>CVSS Score</CVSSLabel>
                    </CVSSScore>
                  )}
                </VulnRightPanel>
              </VulnerabilityItem>
            ))}
          </VulnerabilityList>
        ) : (
          <Card style={{ textAlign: 'center', padding: '60px 20px' }}>
            <p style={{ color: 'rgba(255, 255, 255, 0.7)', fontSize: '1.1rem' }}>
              No vulnerabilities found with this filter.
            </p>
          </Card>
        )}
      </Container>
    </VulnerabilityContainer>
  );
};

export default Vulnerabilities;
