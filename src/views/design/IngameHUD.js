import React from "react";
import styled from "styled-components";
import {Title} from "./Title";
import { GodCardNonResp } from "../../views/design/GodCard";
import ReactHover from "react-hover"


const Form = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  justify-items: center;
  position: absolute;
  top: 8%;
  width: 80vw;
  max-width: 1000px;
  height: 150px;
  border-radius: 13px;
  border: 2px solid #633e1d;
  background-color: rgb(247, 234, 224, 0.8);
`;

const GridDiv = styled.div`
  display: grid;
  grid-template-columns: 20vw 30vw 20vw;
  justify-items: center;
  justify-content: center;
  align-items: center;
  align-content: center;
  box-sizing: border-box;
`;

const SubDiv = styled.div`
  text-align: center;
`;

const TitleNew = styled(Title)`
  display: inline-block;
  padding-bottom: unset;
  font-size: 2.5vw;
`;


const AvatarL = styled.div`
  width: 100px;
  height: 100px;
  max-height: 100px;
  max-width: 100px;
  display: inline-block;
  background-color: rgb(247, 234, 224);
  border-radius: 100px;
  border: #91C474 3px solid;
  background-image: url("${props => (props.godPortrait)}");
  background-size: cover;
`;

const AvatarR = styled.div`
  width: 100px;
  height: 100px;
  max-height: 100px;
  max-width: 100px;
  display: inline-block;
  background-color: rgb(247, 234, 224);
  border-radius: 100px;
  border: #cc8579 3px solid;
  background-image: url("${props => (props.godPortrait)}");
  background-size: cover;
`;

const optionsLeft = {
    followCursor: true,
    shiftX: -110,
    shiftY: -20
};

const optionsRight = {
    followCursor: true,
    shiftX: -310,
    shiftY: -20
};

export const IngameHUD = ({ godPlayer1, godPlayer2,  message }) => {
    return (
        <Form>
            <GridDiv>
                <SubDiv>
                    <ReactHover
                        options={optionsLeft}>
                        <ReactHover.Trigger type='trigger'>
                            <AvatarL godPortrait = {godPlayer1.portrait}/>
                        </ReactHover.Trigger>
                        <ReactHover.Hover type='hover'>
                            <GodCardNonResp god={godPlayer1}/>
                        </ReactHover.Hover>
                    </ReactHover>


                </SubDiv>
                <SubDiv>
                    <TitleNew>{message}</TitleNew>
                </SubDiv>
                <SubDiv>
                    <ReactHover
                        options={optionsRight}>
                        <ReactHover.Trigger type='trigger'>
                            <AvatarR godPortrait = {godPlayer2.portrait}/>
                        </ReactHover.Trigger>
                        <ReactHover.Hover type='hover'>
                            <GodCardNonResp god={godPlayer2}/>
                        </ReactHover.Hover>
                    </ReactHover>
                </SubDiv>
            </GridDiv>
        </Form>
    );
};

export const IngameHUDBase = ({ message }) => {
    return (
        <Form>
            <TitleNew>{message}</TitleNew>
        </Form>
    );
};