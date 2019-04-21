import styled from "styled-components";
import React from "react";
import {Title} from "../../views/design/Title";
import {Label} from "../../views/design/Label";


const Container = styled.div`
  width: 150px;
  height: 300px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  font-size: 16px;
  font-weight: 300;
  padding-bottom: 20px;
  border-radius: 13px;
  border: 2px solid #633e1d;
  background-color: rgb(247, 234, 224, 0.8);
`;


const Avatar = styled.div`
  width: 100px;
  height: 100px;
  min-width: 100px;
  background-color: rgb(247, 234, 224);
  border-radius: 100px;
  border: #633e1d 3px solid;
  background-image: ${props => (props.godPortrait)}
`;

const Skill = styled.div`
  width: 100px;
  height: 50px;
  border-radius: 5px;
  border: #633e1d 3px solid;
  background-image: ${props => (props.skillImage)}
`;




export const GodCard = ({ god }) => {
    return (
        <Container>
            <Title>{god.name}</Title>
            <Avatar godPortrait = {god.portrait} />
            <Label>{god.skills}</Label>
            <Skill skillImage = {god.skillImage} />
        </Container>
    );
};