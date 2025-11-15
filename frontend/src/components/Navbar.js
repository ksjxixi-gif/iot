import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import styled from 'styled-components';
import { FaShieldAlt, FaBars, FaTimes } from 'react-icons/fa';

const NavbarContainer = styled.nav`
  background: rgba(15, 23, 42, 0.95);
  border-bottom: 1px solid rgba(0, 212, 255, 0.2);
  padding: 15px 0;
  position: sticky;
  top: 0;
  z-index: 1000;
  backdrop-filter: blur(10px);
`;

const NavWrapper = styled.div`
  max-width: 1400px;
  margin: 0 auto;
  padding: 0 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const Logo = styled(Link)`
  display: flex;
  align-items: center;
  gap: 10px;
  color: #00d4ff;
  font-size: 1.5rem;
  font-weight: 800;
  text-decoration: none;
  transition: all 0.3s ease;
  
  &:hover {
    text-shadow: 0 0 20px rgba(0, 212, 255, 0.5);
  }
  
  svg {
    font-size: 2rem;
  }
`;

const NavLinks = styled.div`
  display: flex;
  gap: 30px;
  align-items: center;
  
  @media (max-width: 768px) {
    display: ${props => props.isOpen ? 'flex' : 'none'};
    flex-direction: column;
    position: absolute;
    top: 60px;
    left: 0;
    right: 0;
    background: rgba(15, 23, 42, 0.98);
    padding: 20px;
    gap: 15px;
  }
`;

const NavLink = styled(Link)`
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  font-weight: 500;
  transition: all 0.3s ease;
  padding: 8px 12px;
  border-radius: 6px;
  
  &:hover {
    color: #00d4ff;
    background: rgba(0, 212, 255, 0.1);
  }
`;

const MenuToggle = styled.button`
  display: none;
  background: none;
  border: none;
  color: #00d4ff;
  font-size: 1.5rem;
  cursor: pointer;
  
  @media (max-width: 768px) {
    display: block;
  }
`;

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <NavbarContainer>
      <NavWrapper>
        <Logo to="/">
          <FaShieldAlt />
          IOT SENTINEL
        </Logo>
        
        <MenuToggle onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <FaTimes /> : <FaBars />}
        </MenuToggle>

        <NavLinks isOpen={isOpen}>
          <NavLink to="/" onClick={() => setIsOpen(false)}>Home</NavLink>
          <NavLink to="/dashboard" onClick={() => setIsOpen(false)}>Dashboard</NavLink>
          <NavLink to="/scan" onClick={() => setIsOpen(false)}>Scanner</NavLink>
          <NavLink to="/vulnerabilities" onClick={() => setIsOpen(false)}>Vulnerabilities</NavLink>
        </NavLinks>
      </NavWrapper>
    </NavbarContainer>
  );
};

export default Navbar;
