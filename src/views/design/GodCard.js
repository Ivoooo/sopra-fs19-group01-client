import styled from "styled-components";
import React from "react";
import { Title } from "../../views/design/Title";
import { Label } from "../../views/design/Label";

const Container = styled.div`
    &:hover {
    transform: translateY(-2px)
  };
  align-items: center;
  width: 200px;
  height: 320px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  font-size: 14px;
  font-weight: 300;
  padding-bottom: 20px;
  border-radius: 13px;
  border: 2px solid #633e1d;
  background-color: rgb(247, 234, 224, 0.8);
`;

const LabelNew = styled(Label)`
    text-align: center;
`;

const Avatar = styled.div`
  width: 100px;
  height: 100px;
  min-width: 100px;
  background-color: rgb(247, 234, 224);
  border-radius: 100px;
  border: #633e1d 1px solid;
  background-image: url("${props => (props.godPortrait)}");
`;

const Skill = styled.div`
  width: 100px;
  height: 50px;
  border-radius: 5px;
  border: #633e1d 1px solid;
  background-image: url("${props => (props.skillImage)}")
`;

export const GodCard = ({ god }) => {
    return (
        <Container>
            <Title>{god.name}</Title>
            <Avatar godPortrait = {god.portrait} />
            <LabelNew>{god.skills}</LabelNew>
            <Skill skillImage = {god.skillImage} />
        </Container>

    );
};