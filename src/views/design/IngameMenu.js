import React from "react";
import styled from "styled-components";
import Popup from 'reactjs-popup'
import {Button} from "./Button";
import {ButtonContainer} from "./ButtonContainer";


const Form = styled.div`
  position: absolute;
  top: 80%;
  right: 3%;
  width: 40px;
  height: 40px;
  border-radius: 5px;
  border: 2px solid #633e1d;
  background-color: rgb(247, 234, 224);
  cursor: pointer;
`;

const PopupForm = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-left: 37px;
  padding-right: 37px;
  padding-bottom: 20px;
  border-radius: 13px;
  border: 1px solid #633e1d;
  background-color: rgb(247, 234, 224, 0.8);
`;

const MenuLine = styled.hr`
    width: 26px;
    border: 1.5px solid #633e1d;
    border-radius: 1.5px;
 `;

export const IngameMenu = ({ QG, Abandon, Allowed }) => {
    return (
        <Popup trigger={<Form>
            <MenuLine/>
            <MenuLine/>
            <MenuLine/>
        </Form>}
               position="left bottom"
               contentStyle={{
                   border: "none",
                   padding: "0px",
                   backgroundColor: "rgb(0,0,0,0)",
                   borderRadius: "13px"
               }}
               arrow={false}
        >
            <PopupForm>
                <ButtonContainer>
                    <Button onClick={QG}
                            disabled={Allowed}
                    >
                        Quick Game
                    </Button>
                </ButtonContainer>
                <ButtonContainer>
                    {Abandon}
                </ButtonContainer>
            </PopupForm>
        </Popup>
    );
};