import React from "react";
import { BaseContainer } from "../../helpers/layout";
import { withRouter } from "react-router-dom";
import { Button } from "../../views/design/Button";
import { ButtonContainer } from "../../views/design/ButtonContainer"
import {getDomain} from "../../helpers/getDomain";
import { Engine, Scene, ArcRotateCamera, HemisphericLight, Sphere, Ground, Skybox} from 'react-babylonjs'
import {Vector3} from 'babylonjs';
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

    componentDidMount() {}

    render() {
        return (
            <BaseContainer>
                <GameForm>
                    <Engine canvasId="TheGame" canvasStyle={{width: "100%", height: "100%", borderRadius: "10px", border: "3px solid #633e1d"}}>
                        <Scene id="TheGame">
                            <ArcRotateCamera name="TheCamera"
                                             alpha={-Math.PI / 2}
                                             beta={1.1}
                                             radius={20}
                                             target={Vector3.Zero()}
                                             lowerBetaLimit={0.5}
                                             upperBetaLimit={(Math.PI / 2) * 0.9}
                                             lowerRadiusLimit={15}
                                             upperRadiusLimit={30}
                                             zoomOnFactor={0}
                            />
                            <HemisphericLight name="light1" intensity={0.7} direction={Vector3.Up()} />
                            <Skybox rootUrl={"//www.babylonjs.com/assets/skybox/TropicalSunnyDay"} />
                            <Sphere name="sphere1" diameter={2} segments={16} position={new Vector3(0, 1, 0)} />
                            <Ground name="ground1" width={6} height={6} subdivisions={2}  />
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