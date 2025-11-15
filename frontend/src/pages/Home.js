import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { FaShieldAlt, FaRocket, FaChartBar, FaCheckCircle } from 'react-icons/fa';
import { Button, Container } from '../styles/Global';

const HeroSection = styled.section`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0a0e27 0%, #16213e 100%);
  position: relative;
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: -50%;
    right: -50%;
    width: 200%;
    height: 200%;
    background: radial-gradient(circle, rgba(0, 212, 255, 0.1) 0%, transparent 70%);
    animation: pulse 20s ease-in-out infinite;
  }
  
  @keyframes pulse {
    0%, 100% { transform: scale(1); }
    50% { transform: scale(1.1); }
  }
`;

const Content = styled(motion.div)`
  position: relative;
  z-index: 1;
  text-align: center;
  color: white;
`;

const Title = styled(motion.h1)`
  font-size: 4rem;
  font-weight: 800;
  margin-bottom: 20px;
  background: linear-gradient(135deg, #00d4ff, #00ff88);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-shadow: 0 0 40px rgba(0, 212, 255, 0.3);
  
  @media (max-width: 768px) {
    font-size: 2.5rem;
  }
`;

const Subtitle = styled(motion.p)`
  font-size: 1.3rem;
  color: rgba(255, 255, 255, 0.8);
  margin-bottom: 40px;
  line-height: 1.6;
  max-width: 600px;
  margin-left: auto;
  margin-right: auto;
`;

const CTAButtons = styled(motion.div)`
  display: flex;
  gap: 20px;
  justify-content: center;
  flex-wrap: wrap;
  margin-bottom: 60px;
`;

const HowItWorks = styled.section`
  padding: 100px 20px;
  background: linear-gradient(135deg, rgba(15, 23, 42, 0.8), rgba(20, 30, 50, 0.8));
  position: relative;
`;

const SectionTitle = styled.h2`
  font-size: 2.5rem;
  text-align: center;
  color: #00d4ff;
  margin-bottom: 60px;
  font-weight: 800;
`;

const StepsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 30px;
  max-width: 1200px;
  margin: 0 auto;
`;

const StepCard = styled(motion.div)`
  background: rgba(0, 212, 255, 0.05);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 12px;
  padding: 40px 30px;
  text-align: center;
  transition: all 0.3s ease;
  
  &:hover {
    border-color: rgba(0, 212, 255, 0.8);
    box-shadow: 0 8px 32px rgba(0, 212, 255, 0.2);
    transform: translateY(-10px);
  }
`;

const StepNumber = styled.div`
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, #00d4ff, #0099cc);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  font-weight: bold;
  margin: 0 auto 20px;
  color: white;
`;

const StepTitle = styled.h3`
  font-size: 1.3rem;
  color: #00d4ff;
  margin-bottom: 15px;
`;

const StepDescription = styled.p`
  color: rgba(255, 255, 255, 0.7);
  line-height: 1.6;
`;

const FeaturesSection = styled.section`
  padding: 100px 20px;
  background: linear-gradient(135deg, #0a0e27 0%, #16213e 100%);
  position: relative;
`;

const FeaturesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 30px;
  max-width: 1200px;
  margin: 0 auto;
`;

const FeatureCard = styled(motion.div)`
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(0, 212, 255, 0.3);
  border-radius: 12px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  
  svg {
    font-size: 3rem;
    color: #00d4ff;
    margin-bottom: 20px;
  }
`;

const FeatureName = styled.h3`
  color: #00d4ff;
  font-size: 1.2rem;
  margin-bottom: 10px;
`;

const FeatureDescription = styled.p`
  color: rgba(255, 255, 255, 0.7);
  font-size: 0.95rem;
  line-height: 1.5;
`;

const HomeTemplate = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.3,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  return (
    <>
      {/* Hero Section */}
      <HeroSection>
        <Content variants={containerVariants} initial="hidden" animate="visible">
          <Title
            variants={itemVariants}
          >
            IOT SENTINEL
          </Title>
          <Subtitle variants={itemVariants}>
            Scan, detect, and secure IoT devices and networks with actionable insights
          </Subtitle>
          <CTAButtons variants={itemVariants}>
            <Button size="large">Start Scan</Button>
            <Button size="large" style={{ background: 'rgba(0, 212, 255, 0.2)', border: '2px solid #00d4ff' }}>View Demo</Button>
            <Button size="large" style={{ background: 'rgba(0, 255, 136, 0.2)', border: '2px solid #00ff88' }}>Get Report</Button>
          </CTAButtons>
        </Content>
      </HeroSection>

      {/* How It Works */}
      <HowItWorks>
        <Container>
          <SectionTitle>How It Works</SectionTitle>
          <StepsGrid>
            <StepCard
              whileHover={{ y: -10 }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <StepNumber>1</StepNumber>
              <StepTitle>Network & Device Discovery</StepTitle>
              <StepDescription>
                Automatically discover all IoT devices on your network using advanced scanning (Nmap, Masscan)
              </StepDescription>
            </StepCard>

            <StepCard
              whileHover={{ y: -10 }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
            >
              <StepNumber>2</StepNumber>
              <StepTitle>Protocol Analysis</StepTitle>
              <StepDescription>
                Analyze communication protocols (HTTP, MQTT, CoAP) to identify security weaknesses and misconfigurations
              </StepDescription>
            </StepCard>

            <StepCard
              whileHover={{ y: -10 }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
            >
              <StepNumber>3</StepNumber>
              <StepTitle>Vulnerability Detection</StepTitle>
              <StepDescription>
                Identify CVEs, weak ports, and security misconfigurations with detailed vulnerability assessments
              </StepDescription>
            </StepCard>

            <StepCard
              whileHover={{ y: -10 }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
            >
              <StepNumber>4</StepNumber>
              <StepTitle>Threat Scoring</StepTitle>
              <StepDescription>
                Get AI-powered risk assessments and threat scoring for each device and network segment
              </StepDescription>
            </StepCard>

            <StepCard
              whileHover={{ y: -10 }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <StepNumber>5</StepNumber>
              <StepTitle>Recommendations</StepTitle>
              <StepDescription>
                Receive actionable security measures and remediation steps tailored to your environment
              </StepDescription>
            </StepCard>

            <StepCard
              whileHover={{ y: -10 }}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
            >
              <StepNumber>6</StepNumber>
              <StepTitle>Report Generation</StepTitle>
              <StepDescription>
                Download comprehensive security assessment reports in PDF or JSON format
              </StepDescription>
            </StepCard>
          </StepsGrid>
        </Container>
      </HowItWorks>

      {/* Features Section */}
      <FeaturesSection>
        <Container>
          <SectionTitle>Key Features</SectionTitle>
          <FeaturesGrid>
            <FeatureCard whileHover={{ y: -10 }} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}>
              <FaShieldAlt />
              <FeatureName>Device Inventory</FeatureName>
              <FeatureDescription>Complete fingerprinting and classification of all IoT devices</FeatureDescription>
            </FeatureCard>

            <FeatureCard whileHover={{ y: -10 }} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ delay: 0.1 }}>
              <FaChartBar />
              <FeatureName>Protocol Analysis</FeatureName>
              <FeatureDescription>Detect and analyze MQTT, CoAP, HTTP and other IoT protocols</FeatureDescription>
            </FeatureCard>

            <FeatureCard whileHover={{ y: -10 }} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ delay: 0.2 }}>
              <FaRocket />
              <FeatureName>Vulnerability Scoring</FeatureName>
              <FeatureDescription>AI-powered risk assessment with CVSS scoring and prioritization</FeatureDescription>
            </FeatureCard>

            <FeatureCard whileHover={{ y: -10 }} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ delay: 0.3 }}>
              <FaCheckCircle />
              <FeatureName>Real-time Alerts</FeatureName>
              <FeatureDescription>Instant notifications for critical threats and anomalies</FeatureDescription>
            </FeatureCard>

            <FeatureCard whileHover={{ y: -10 }} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ delay: 0.4 }}>
              <FaShieldAlt />
              <FeatureName>Remediation Guides</FeatureName>
              <FeatureDescription>Actionable security controls and step-by-step remediation measures</FeatureDescription>
            </FeatureCard>

            <FeatureCard whileHover={{ y: -10 }} initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ delay: 0.5 }}>
              <FaChartBar />
              <FeatureName>PDF/JSON Reports</FeatureName>
              <FeatureDescription>Generate comprehensive security assessment reports in multiple formats</FeatureDescription>
            </FeatureCard>
          </FeaturesGrid>
        </Container>
      </FeaturesSection>
    </>
  );
};

export default HomeTemplate;
