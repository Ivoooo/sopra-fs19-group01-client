import React from "react";
import styled from "styled-components";
import img from "./Santorini_Title.png";

const LogoContainer = styled.div`
  padding-top: 5%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding-bottom: 2%;
`;

const AppLogo = styled.img`
  width: 95%;
  max-width: 800px; 
 `;

export const SantoriniLogo = props => {
    return (
        <LogoContainer>
            <AppLogo  src={img} alt="SantoriniLogo"/>
        </LogoContainer>
    );
};