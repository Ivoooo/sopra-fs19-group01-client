import React from "react";
import { BaseContainer } from "../../helpers/layout";
import { withRouter } from "react-router-dom";
import { Button } from "../../views/design/Button";
import { ButtonContainer } from "../../views/design/ButtonContainer"
import {getDomain} from "../../helpers/getDomain";
import { Engine, Scene, ArcRotateCamera, HemisphericLight, Ground, Skybox, Box, StandardMaterial} from 'react-babylonjs'
import styled from "styled-components";
import * as BABYLON from "babylonjs";
import GodSelect from "./GodSelect";

const GameForm = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: center;
  height: 80vh;
`;

class Ingame extends React.Component {
    //todo change Player1 to player1 ect.
    constructor() {
        super();
        this.state = {
            gameId: null,
            gameType: 'BASIC',
            gameStatus: 'RUNNING',
            Player1: null, //always me
            Player2: null, //always the opponent
            currentPlayer: null,
            actionHistory: null,
            fieldId: null,
            field: null,
        };
        this.findGame(); //ot get the gameId and gameStatus after that only checkGame should be called
    }

    //converts the game JSON response of the API into the state.
    gameJSONtoState(game) {
        console.log(game);
        //todo if clause to set player1 as me
        this.setState({gameId: game['id'], gameType: game['gameType'], gameStatus: game['status'],
            Player1: game['players'][0], Player2: game['players'][1], currentPlayer: game['currentPlayer'],
            actionHistory: game['actionHistory'], fieldId: game['field']['ide'], field: game['field']['field']});
    }

    //fetch ALL games and find the first one where you challenged someone (running or pending)
    //on success: update the this.state.gameId
    //on failure: this.state.gameId = 0 and this.state.gameState = 'DELETED'
    findGame() {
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
                                    //if challenger or being challenged
                                    if ((String(games[i]['challengedUserId']) === localStorage.getItem('id')) ||
                                            games[i]['ownerToken'] === localStorage.getItem('token')) {
                                        if(games[i]['status'] === 'RUNNING') {
                                            this.gameJSONtoState(games[i]);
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

    //use this to continuously update the local gameState
    //needs the game ID and then finds the rest.
    getGame() {
        fetch(`${getDomain()}/games/${this.state.gameId}`, {
            method: "GET",
        })
            .then(response => {
                if(response.ok) {
                    response.json()
                        .then(game => this.gameJSONtoState(game))
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when cancelling the challenge: " + err.msg);
            })
    }

    //todo this request says that you're done with your turn.
    nextPlayer() {

    }

    //todo make this one
    //check what's possible to do next. A mini 'ruleEngine'
    getNextMove() {
        this.getGame();
        if(this.state.currentPlayer === localStorage.getItem('id')) {
            if(this.state.Player1.god == null) {
                this.props.history.push('/game/godSelect'); //todo think about if this is the best way
            }
            if(this.state.actionHistory === 'build') {
                //will be done after GodSelect
            }

            this.nextPlayer();
        }
    }

    //todo corner case of not having a worker planted at all currently doesn't work
    //todo should work but not thoroughly tested.
    getMoves(workerId) {
        fetch(`${getDomain()}/games/${this.state.gameId}/workers?playerId=${localStorage.getItem('id')}`, {
            method: "GET",
            body: JSON.stringify({
                selectedWorker: workerId
            })
        })
            .then(response => {
                if(response.ok) {
                    return response.json()
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when cancelling the challenge: " + err.msg);
            })
    }

    //todo check if it is even possible to move there or your turn or does that the backend?
    //todo should work but not thoroughly tested.
    move(workerId, x, y) {
        fetch(`${getDomain()}/games/${this.state.gameId}/workers?playerId=${localStorage.getItem('id')}&x=${x}&y=${y}`, {
            method: "PUT",
            body: JSON.stringify({
                selectedWorker: workerId
            })
        })
            .then(response => {
                if(response.ok) {
                    response.json()
                        .then(game => this.gameJSONtoState(game))
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when cancelling the challenge: " + err.msg);
            })
    }

    //todo is it a good idea that the workerId is needed? Can you build with the wrong one?
    //todo should work but not thoroughly tested.
    getBuilds(workerId) {
        fetch(`${getDomain()}/games/${this.state.gameId}/buildings?playerId=${localStorage.getItem('id')}`, {
            method: "GET",
            body: JSON.stringify({
                selectedWorker: workerId
            })
        })
            .then(response => {
                if(response.ok) {
                    return response.json()
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when cancelling the challenge: " + err.msg);
            })
    }

    //todo should work but not thoroughly tested.
    build(x, y) {
        fetch(`${getDomain()}/games/${this.state.gameId}/buildings?playerId=${localStorage.getItem('id')}&x=${x}&y=${y}`, {
            method: "PUT",
        })
            .then(response => {
                if(response.ok) {
                    return response.json()
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when cancelling the challenge: " + err.msg);
            })
    }

    //todo delete this once game is properly implemented
    logout() {
        localStorage.clear();
        this.props.history.push("/login");
    }

    renderBuilding(x, y, height, blocked) {
        //TODO write this function
    }

    renderBoard(board) {
        //TODO write this function
    }


    componentDidMount() {
        this.interval = setInterval(() => this.getGame() , 1000); //to trigger reloading
    }

    componentWillUnmount() { //to prevent errors when constantly reloading
        clearInterval(this.interval);
    }

    render() {
        //todo implement god support?
        if(this.state.gameStatus !== 'RUNNING') {
            this.props.history.push('/game');
        }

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