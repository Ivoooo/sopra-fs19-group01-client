import React from "react";
import styled from "styled-components";
import img from "./Santorini_Title.png";

const LogoContainer = styled.div`
  padding-top: 50px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
`;

const AppLogo = styled.img`
  width: 95%;
  max-width: 700px; 
 `;

export const SantoriniLogo = props => {
    return (
        <LogoContainer>
            <AppLogo  src={img} alt="SantoriniLogo"/>
        </LogoContainer>
    );
};