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
  font-size: 14px;
  font-weight: 300;
  border-radius: 13px;
  border-width: 3px;
  border-style: solid;
  border-color: ${props => (props.selected ? "#633e1d" : "#91C474")};;
  background-color: rgb(247, 234, 224, 0.8);
  cursor: pointer;
`;

const ContainerNon = styled.div`
    &:hover {
    transform: translateY(-2px)
  };
  align-items: center;
  width: 200px;
  height: 320px;
  display: flex;
  flex-direction: column;
  font-size: 14px;
  font-weight: 300;
  border-radius: 13px;
  border-width: 3px;
  border-style: solid;
  border-color: ${props => (props.selected ? "#633e1d" : "#91C474")};;
  background-color: rgb(247, 234, 224);
  cursor: pointer;
`;

const LabelNew = styled(Label)`
    text-align: center;
    font-size: 10px;
    margin-left: 5px;
    margin-right: 5px;
    height: 70px;
    margin-bottom: 5px;
`;

const TitleNew = styled(Title)`
  padding-bottom: unset;
  margin-bottom: 5px;
`;

const Avatar = styled.div`
  width: 100px;
  height: 100px;
  min-width: 100px;
  background-color: rgb(247, 234, 224);
  border-radius: 100px;
  border: #633e1d 1px solid;
  background-image: url("${props => (props.godPortrait)}");
  background-size: cover;
  margin-bottom: 10px;
`;

const Skill = styled.div`
  width: 100px;
  height: 50px;
  border-radius: 5px;
  border: #633e1d 1px solid;
  background-image: url("${props => (props.skillImage)}");
  background-size: cover;
`;

export const GodCard = ({ god, onGodClick, selected }) => {
    return (
        <Container onClick={onGodClick} selected={selected}>
            <TitleNew>{god.name}</TitleNew>
            <Avatar godPortrait = {god.portrait} />
            <LabelNew>{god.skills}</LabelNew>
            <Skill skillImage = {god.skillImage} />
        </Container>
    );
};

export const GodCardNonResp = ({ god }) => {
    return (
        <ContainerNon selected={true}>
            <TitleNew>{god.name}</TitleNew>
            <Avatar godPortrait = {god.portrait} />
            <LabelNew>{god.skills}</LabelNew>
            <Skill skillImage = {god.skillImage} />
        </ContainerNon>
    );
};