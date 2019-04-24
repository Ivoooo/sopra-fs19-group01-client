import React from "react";
import { BaseContainer } from "../../helpers/layout";
import { withRouter } from "react-router-dom";
import { Button } from "../../views/design/Button";
import { ButtonContainer } from "../../views/design/ButtonContainer"
import {getDomain} from "../../helpers/getDomain";
import { Engine, Scene, ArcRotateCamera, HemisphericLight, Ground, Skybox, Box, StandardMaterial} from 'react-babylonjs'
import styled from "styled-components";
import * as BABYLON from "babylonjs";

const GameForm = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: center;
  height: 80vh;
`;

class Ingame extends React.Component {
    constructor() {
        super();
        this.state ={
            gameId: null,
            opponentId: null,
            opponentName: null,
            opponentToken: null,
            board: null
        }
    }

    logout(id) {
        fetch(`${getDomain()}/login/${id}`, {
            method: "POST"
        }).catch(err => {
            console.log(err);
            alert("Something went wrong logging out: " + err);
        });
        localStorage.clear();
        this.props.history.push("/login");
    }

    renderBuilding(x, y, height, blocked) {
        //TODO write this function
    }

    renderBoard(board) {
        //TODO write this function
    }
    componentDidMount() {}

    render() {
        return (
            <BaseContainer>
                <GameForm>
                    <Engine canvasId="TheGame"
                            canvasStyle={{width: "100%", height: "100%", borderRadius: "10px", border: "3px solid #633e1d"}}>
                        <Scene
                            id="TheGame"
                        >
                            <ArcRotateCamera name="TheCamera"
                                             alpha={-Math.PI / 2}
                                             beta={1.1}
                                             radius={30}
                                             target={new BABYLON.Vector3(10, 3, 10)}
                                             lowerBetaLimit={0.5}
                                             upperBetaLimit={(Math.PI / 2) * 0.9}
                                             lowerRadiusLimit={20}
                                             upperRadiusLimit={40}
                                             zoomOnFactor={0}
                            />
                            <HemisphericLight name="light1" intensity={0.7} direction={BABYLON.Vector3.Up()} />
                            <Skybox rootUrl={"//www.babylonjs.com/assets/skybox/TropicalSunnyDay"} />
                            <Box name="00" height={1} width={5} depth={5} position={new BABYLON.Vector3(0, 0, 0)} >
                                <StandardMaterial diffuseColor={new BABYLON.Color3.FromHexString("#91c474")}/>
                            </Box>
                            <Box name="00" height={1} width={5} depth={5} position={new BABYLON.Vector3(0, 0, 0)} >
                                <StandardMaterial diffuseColor={new BABYLON.Color3.FromHexString("#91c474")}/>
                            </Box>
                            <Ground name="ground1" width={25} height={25} subdivisions={5} position ={new BABYLON.Vector3(10,0,10)}  />
                        </Scene>
                    </Engine>
                </GameForm>
                <ButtonContainer>
                    <Button
                        width="50%"
                        onClick={() => {
                            this.logout();
                        }}
                    >
                        Logout
                    </Button>
                </ButtonContainer>
            </BaseContainer>
        );
    }
}

/**
 * You can get access to the history object's properties via the withRouter.
 * withRouter will pass updated match, location, and history props to the wrapped component whenever it renders.
 */
export default withRouter(Ingame);