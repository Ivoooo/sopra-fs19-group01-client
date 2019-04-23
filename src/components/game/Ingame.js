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
        this.state = {
            gameId: null,
            gameStatus: 'RUNNING',
            opponentName: null,
            board: null
        };
        this.getGames(); //ot get the gameId and gameStatus after that only checkGame should be called
    }

    //fetch ALL games and find the first one where you challenged someone (running or pending)
    //on success: update the this.state.gameId
    //on failure: this.state.gameId = 0 and this.state.gameState = 'DELETED'
    getGames() {
        fetch(`${getDomain()}/games`, {
            method: "GET",
        })
            .then(response => {
                if (response.ok) {
                    response.json()
                        .then(async games => {
                            console.log(games);
                            for (let i in games) {
                                if (games.hasOwnProperty(i)) {
                                    if (games[i]['ownerToken'] === localStorage.getItem('token') || (String(games[i]['challengedUserId']) === localStorage.getItem('id'))) {
                                        if(games[i]['status'] === 'RUNNING') {
                                            this.setState({gameId: games[i]['id']});
                                            return;
                                        }
                                    }
                                }
                            }
                            // in case the game got  abandoned.
                            this.setState({gameStatus: 'DELETED', gameId: 0});
                        })
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                if (err.message.match(/Failed to fetch/)) {
                    alert("The server cannot be reached. Did you start it?");
                } else {
                    alert(`Something went wrong when checking if the user has been challenged: ${err.message}`);
                }
            });
    }

    //todo delete this once game is properly implemented
    logout() {
        localStorage.clear();
        this.props.history.push("/login");
    }

    componentDidMount() {}

    render() {
        if(this.state.gameStatus !== 'RUNNING') {
            this.props.history.push('/game');
        }

        return (
            <BaseContainer>
                <GameForm>
                    <Engine canvasId="TheGame" canvasStyle={{width: "100%", height: "100%", borderRadius: "10px", border: "3px solid #633e1d"}}>
                        <Scene id="TheGame">
                            <ArcRotateCamera name="camera1"
                                             alpha={Math.PI / -2}
                                             beta={Math.PI / 2}
                                             radius={0.05} target={Vector3.Zero()} minZ={0.001}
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