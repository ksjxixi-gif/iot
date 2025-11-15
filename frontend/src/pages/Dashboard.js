import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { PieChart, Pie, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { deviceAPI, vulnerabilityAPI, statisticsAPI } from '../services/api';
import { Badge, Card, Container, LoadingSpinner } from '../styles/Global';

const DashboardContainer = styled.div`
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

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
`;

const StatCard = styled(motion.div)`
  background: rgba(0, 212, 255, 0.05);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 12px;
  padding: 30px;
  text-align: center;
  
  &:hover {
    border-color: rgba(0, 212, 255, 0.8);
    box-shadow: 0 8px 32px rgba(0, 212, 255, 0.2);
  }
`;

const StatLabel = styled.p`
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 10px;
`;

const StatValue = styled.h3`
  color: #00d4ff;
  font-size: 2rem;
  margin: 0;
`;

const ChartGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 30px;
  margin-bottom: 40px;
`;

const ChartCard = styled(Card)`
  display: flex;
  flex-direction: column;
`;

const ChartTitle = styled.h3`
  color: #00d4ff;
  margin-bottom: 20px;
  font-size: 1.2rem;
`;

const DevicesTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: 20px;
  
  th, td {
    padding: 15px;
    text-align: left;
    border-bottom: 1px solid rgba(0, 212, 255, 0.2);
    color: rgba(255, 255, 255, 0.9);
  }
  
  th {
    background: rgba(0, 212, 255, 0.1);
    color: #00d4ff;
    font-weight: 600;
  }
  
  tr:hover {
    background: rgba(0, 212, 255, 0.05);
  }
`;

const RiskScoreBars = styled.div`
  width: 100%;
  height: 8px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  overflow: hidden;
  
  &::after {
    content: '';
    display: block;
    height: 100%;
    background: ${props => {
      const score = props.score || 0;
      if (score >= 80) return '#FF0000';
      if (score >= 60) return '#FF6B00';
      if (score >= 40) return '#FFD700';
      if (score >= 20) return '#90EE90';
      return '#00BFFF';
    }};
    width: ${props => Math.min(props.score || 0, 100)}%;
    border-radius: 4px;
  }
`;

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [devices, setDevices] = useState([]);
  const [vulnerabilities, setVulnerabilities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, devicesRes, vulnsRes] = await Promise.all([
          statisticsAPI.get(),
          deviceAPI.getAll(),
          vulnerabilityAPI.getAll(),
        ]);
        
        setStats(statsRes.data);
        setDevices(devicesRes.data);
        setVulnerabilities(vulnsRes.data);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <DashboardContainer style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <LoadingSpinner />
      </DashboardContainer>
    );
  }

  const severityData = stats ? [
    { name: 'Critical', value: stats.critical_vulnerabilities, fill: '#FF0000' },
    { name: 'High', value: stats.high_vulnerabilities, fill: '#FF6B00' },
    { name: 'Medium', value: stats.total_vulnerabilities - stats.critical_vulnerabilities - stats.high_vulnerabilities, fill: '#FFD700' },
  ] : [];

  const deviceTypeData = [
    { name: 'Routers', value: devices.filter(d => d.device_type === 'Router').length },
    { name: 'Cameras', value: devices.filter(d => d.device_type === 'Camera').length },
    { name: 'Sensors', value: devices.filter(d => d.device_type === 'Sensor').length },
    { name: 'Other', value: devices.filter(d => !d.device_type || !['Router', 'Camera', 'Sensor'].includes(d.device_type)).length },
  ];

  return (
    <DashboardContainer>
      <Container>
        <PageTitle>Security Dashboard</PageTitle>

        {/* Statistics Cards */}
        <StatsGrid>
          <StatCard whileHover={{ y: -5 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <StatLabel>Total Devices</StatLabel>
            <StatValue>{stats?.total_devices || 0}</StatValue>
          </StatCard>

          <StatCard whileHover={{ y: -5 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}>
            <StatLabel>Total Vulnerabilities</StatLabel>
            <StatValue>{stats?.total_vulnerabilities || 0}</StatValue>
          </StatCard>

          <StatCard whileHover={{ y: -5 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            <StatLabel>Critical Issues</StatLabel>
            <StatValue style={{ color: '#FF0000' }}>{stats?.critical_vulnerabilities || 0}</StatValue>
          </StatCard>

          <StatCard whileHover={{ y: -5 }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
            <StatLabel>Avg Risk Score</StatLabel>
            <StatValue>{(stats?.average_risk_score || 0).toFixed(1)}</StatValue>
          </StatCard>
        </StatsGrid>

        {/* Charts */}
        <ChartGrid>
          <ChartCard>
            <ChartTitle>Vulnerability Severity Distribution</ChartTitle>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={severityData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {severityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard>
            <ChartTitle>Devices by Type</ChartTitle>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={deviceTypeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 212, 255, 0.2)" />
                <XAxis dataKey="name" stroke="rgba(255, 255, 255, 0.5)" />
                <YAxis stroke="rgba(255, 255, 255, 0.5)" />
                <Tooltip contentStyle={{ background: '#16213e', border: '1px solid #00d4ff' }} />
                <Bar dataKey="value" fill="#00d4ff" />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </ChartGrid>

        {/* Devices Table */}
        <Card>
          <h2 style={{ color: '#00d4ff', marginBottom: '20px' }}>Scanned Devices</h2>
          {devices.length > 0 ? (
            <DevicesTable>
              <thead>
                <tr>
                  <th>IP Address</th>
                  <th>Hostname</th>
                  <th>Device Type</th>
                  <th>Risk Score</th>
                  <th>Last Scan</th>
                </tr>
              </thead>
              <tbody>
                {devices.map(device => (
                  <tr key={device.id}>
                    <td>{device.ip_address}</td>
                    <td>{device.hostname || 'Unknown'}</td>
                    <td>{device.device_type || 'Unknown'}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <RiskScoreBars score={device.risk_score} />
                        <span>{device.risk_score.toFixed(1)}</span>
                      </div>
                    </td>
                    <td>{device.last_scan ? new Date(device.last_scan).toLocaleDateString() : 'Never'}</td>
                  </tr>
                ))}
              </tbody>
            </DevicesTable>
          ) : (
            <p style={{ color: 'rgba(255, 255, 255, 0.7)', textAlign: 'center', padding: '40px' }}>
              No devices scanned yet. Start a network scan to begin.
            </p>
          )}
        </Card>
      </Container>
    </DashboardContainer>
  );
};

export default Dashboard;
