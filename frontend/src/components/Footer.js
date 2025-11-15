import React from 'react';
import styled from 'styled-components';
import { FaGithub, FaLinkedin, FaTwitter } from 'react-icons/fa';

const FooterContainer = styled.footer`
  background: rgba(15, 23, 42, 0.95);
  border-top: 1px solid rgba(0, 212, 255, 0.2);
  padding: 50px 20px;
  margin-top: 100px;
`;

const FooterContent = styled.div`
  max-width: 1400px;
  margin: 0 auto;
`;

const FooterGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 40px;
  margin-bottom: 40px;
`;

const FooterSection = styled.div`
  h3 {
    color: #00d4ff;
    margin-bottom: 15px;
    font-size: 1.1rem;
  }
  
  p {
    color: rgba(255, 255, 255, 0.6);
    line-height: 1.8;
    margin: 8px 0;
  }
  
  a {
    color: #00d4ff;
    text-decoration: none;
    transition: all 0.3s ease;
    
    &:hover {
      text-shadow: 0 0 10px rgba(0, 212, 255, 0.5);
    }
  }
`;

const SocialLinks = styled.div`
  display: flex;
  gap: 20px;
  margin-top: 15px;
  
  a {
    color: rgba(255, 255, 255, 0.6);
    font-size: 1.5rem;
    transition: all 0.3s ease;
    
    &:hover {
      color: #00d4ff;
    }
  }
`;

const FooterBottom = styled.div`
  border-top: 1px solid rgba(0, 212, 255, 0.2);
  padding-top: 30px;
  text-align: center;
  color: rgba(255, 255, 255, 0.5);
`;

const Footer = () => {
  return (
    <FooterContainer>
      <FooterContent>
        <FooterGrid>
          <FooterSection>
            <h3>About IOT SENTINEL</h3>
            <p>
              Professional-grade IoT security scanning and vulnerability assessment platform
              designed to protect your connected devices and networks.
            </p>
          </FooterSection>

          <FooterSection>
            <h3>Quick Links</h3>
            <p><a href="/">Home</a></p>
            <p><a href="/dashboard">Dashboard</a></p>
            <p><a href="/scan">Scanner</a></p>
            <p><a href="/vulnerabilities">Vulnerabilities</a></p>
          </FooterSection>

          <FooterSection>
            <h3>Resources</h3>
            <p><a href="#">Documentation</a></p>
            <p><a href="#">API Reference</a></p>
            <p><a href="#">Security Policy</a></p>
            <p><a href="#">Privacy Policy</a></p>
          </FooterSection>

          <FooterSection>
            <h3>Connect</h3>
            <p>Get in touch with our team for enterprise solutions</p>
            <p>Email: <a href="mailto:info@iotsentinel.com">info@iotsentinel.com</a></p>
            <SocialLinks>
              <a href="#" title="GitHub"><FaGithub /></a>
              <a href="#" title="LinkedIn"><FaLinkedin /></a>
              <a href="#" title="Twitter"><FaTwitter /></a>
            </SocialLinks>
          </FooterSection>
        </FooterGrid>

        <FooterBottom>
          <p>&copy; 2024 IOT SENTINEL. All rights reserved. | Protecting the IoT Ecosystem</p>
        </FooterBottom>
      </FooterContent>
    </FooterContainer>
  );
};

export default Footer;
