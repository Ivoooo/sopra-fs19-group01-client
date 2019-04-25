import React from "react";
import { BaseContainer } from "../../helpers/layout";
import { withRouter } from "react-router-dom";
import { Button } from "../../views/design/Button";
import { ButtonContainer } from "../../views/design/ButtonContainer"
import {getDomain} from "../../helpers/getDomain";
import {Engine, Scene, ArcRotateCamera, HemisphericLight, Sphere, StandardMaterial} from 'react-babylonjs'
import styled from "styled-components";
import * as BABYLON from "babylonjs";
import GodSelect from "./GodSelect";
import { ThreeBuilding } from "../../views/design3d/ThreeBuilding";
import { ThreePlayingField } from "../../views/design3d/ThreePlayingField";
import { ThreeWorker } from "../../views/design3d/ThreeWorker";
import Building from "../shared/models/Building";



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
            showCircle: false,
            //List with the Meshes that are reactive to a click by the user
            allowedMeshes: [
                '5',
                '6'
            ],
            gameId: null,
            gameType: 'BASIC',
            gameStatus: 'RUNNING',
            player1: {god: null}, //always me
            player2: {god: null}, //always the opponent
            currentPlayer: 0,
            actionHistory: null,
            fieldId: null,
            field: [
                {
                    "level": 0,
                    "blocked": false,
                    "x": 0,
                    "y": 0
                },
                {
                    "level": 3,
                    "blocked": false,
                    "x": 0,
                    "y": 1
                },
                {
                    "level": 2,
                    "blocked": false,
                    "x": 0,
                    "y": 2
                },
                {
                    "level": 1,
                    "blocked": true,
                    "x": 0,
                    "y": 3
                },
                {
                    "level": 3,
                    "blocked": true,
                    "x": 0,
                    "y": 4
                },
                {
                    "level": 2,
                    "blocked": false,
                    "x": 1,
                    "y": 0
                },
                {
                    "level": 4,
                    "blocked": true,
                    "x": 1,
                    "y": 1
                },
                {
                    "level": 1,
                    "blocked": false,
                    "x": 1,
                    "y": 2
                },
                {
                    "level": 1,
                    "blocked": false,
                    "x": 1,
                    "y": 3
                },
                {
                    "level": 4,
                    "blocked": true,
                    "x": 1,
                    "y": 4
                },
                {
                    "level": 3,
                    "blocked": false,
                    "x": 2,
                    "y": 0
                },
                {
                    "level": 1,
                    "blocked": false,
                    "x": 2,
                    "y": 1
                },
                {
                    "level": 3,
                    "blocked": false,
                    "x": 2,
                    "y": 2
                },
                {
                    "level": 3,
                    "blocked": true,
                    "x": 2,
                    "y": 3
                },
                {
                    "level": 2,
                    "blocked": false,
                    "x": 2,
                    "y": 4
                },
                {
                    "level": 1,
                    "blocked": false,
                    "x": 3,
                    "y": 0
                },
                {
                    "level": 0,
                    "blocked": false,
                    "x": 3,
                    "y": 1
                },
                {
                    "level": 0,
                    "blocked": false,
                    "x": 3,
                    "y": 2
                },
                {
                    "level": 2,
                    "blocked": false,
                    "x": 3,
                    "y": 3
                },
                {
                    "level": 4,
                    "blocked": true,
                    "x": 3,
                    "y": 4
                },
                {
                    "level": 1,
                    "blocked": false,
                    "x": 4,
                    "y": 0
                },
                {
                    "level": 0,
                    "blocked": false,
                    "x": 4,
                    "y": 1
                },
                {
                    "level": 3,
                    "blocked": false,
                    "x": 4,
                    "y": 2
                },
                {
                    "level": 3,
                    "blocked": false,
                    "x": 4,
                    "y": 3
                },
                {
                    "level": 0,
                    "blocked": false,
                    "x": 4,
                    "y": 4
                }
            ],
            godSelected: false,
        };
        this.meshPicked = this.meshPicked.bind(this);
        this.findGame(); //to get the gameId and gameStatus after that only checkGame should be called
    }

    //converts the game JSON response of the API into the state.
    gameJSONtoState(game) {
        console.log(game);
        this.setState({gameId: game['id'], gameType: game['gameType'], gameStatus: game['status'],
            currentPlayer: game['currentPlayer'], actionHistory: game['actionHistory'], fieldId: game['field']['ide'],
            field: game['field']['field']});
        if(game['players'][0]['id'] === localStorage.getItem('id')) {
            this.setState({player1: game['players'][0], player2: game['players'][1]});
        }
        else {
            this.setState({player1: game['players'][1], player2: game['players'][0]});
        }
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
                alert("Something went wrong when getting the game: " + err.msg);
            })
    }

    //todo this request says that you're done with your turn.
    nextPlayer() {

    }

    //todo make this one
    //check what's possible to do next. A mini 'ruleEngine'
    getNextMove() {
        this.getGame();
        if(this.state.godSelected) {
            if(this.state.currentPlayer === localStorage.getItem('id')) {

                //console.log(game['players'][0]['god']['name']); proper way to get to gods

                //in the end...
                this.nextPlayer();
            }
        }

        else if(this.state.player1.god === null || this.state.player2.god === null) {
            this.props.history.push('/game/godSelect')
        }
        else {
            this.setState({godSelected: true});
            this.getNextMove();
        }
    }

    //todo corner case of not having a worker planted at all currently doesn't work
    //todo should work but not thoroughly tested.
    getMoves(workerId) { //this.state.player1['workerList'][0]['id']
        fetch(`${getDomain()}/games/${this.state.gameId}/workers?playerId=${localStorage.getItem('id')}&workerId=${workerId}`, {
            method: "GET",
        })
            .then(response => {
                console.log(response);
                if(response.ok) {
                    return response.json()
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when getting all possible moves: " + err.msg);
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
        fetch(`${getDomain()}/games/${this.state.gameId}/buildings?playerId=${localStorage.getItem('id')}&workerId=${workerId}`, {
            method: "GET",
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

    //TODO impolement function that gets the level of a building at a certain x, y location
    GetLevelAtCord(x, y) {
        let building;
        for (building in this.state.field) {
            if (building.x === x && building.y === y) {
                return building.level
            }
        }
    }

    //This is the function that manages the whole behavior of the interactive part of our front end
    meshPicked(mesh) {
        if (this.state.allowedMeshes.indexOf(mesh.name) !== -1) {
            this.setState((state) => ({
                ...state,
                showCircle: true,
            }))
        }
        else {
            console.log('ignoring clicks on:', mesh.name, this.state)
        }
    }


    componentDidMount() {
        this.interval = setInterval(() => this.getGame() , 1000); //to trigger reloading
    }

    componentWillUnmount() { //to prevent errors when constantly reloading
        clearInterval(this.interval);
    }

    render() {
        //todo implement god support?

        //todo implement 'FINISHED' support
        if(this.state.gameStatus !== 'RUNNING') {
            this.props.history.push('/game');
        }

        return (
            <BaseContainer>
                <GameForm>
                    <Engine canvasId="TheGame"
                            canvasStyle={{width: "100%", height: "100%", borderRadius: "10px", border: "3px solid #633e1d"}}
                            antialias={true}
                    >
                        <Scene
                            id="TheGame"
                            ambientColor={new BABYLON.Color3.FromHexString("#a1dfe5")}
                            clearColor={new BABYLON.Color3.FromHexString("#fefdfb")}
                            fogMode={3}
                            fogStart={40}
                            fogEnd={100}
                            fogColor={new BABYLON.Color3.FromHexString("#fefdfb")}
                            onMeshPicked={this.meshPicked}
                        >
                            <ArcRotateCamera name="TheCamera"
                                             alpha={-Math.PI/4}
                                             beta={1.1}
                                             radius={30}
                                             target={new BABYLON.Vector3(10, 3, 10)}
                                             lowerBetaLimit={0.5}
                                             upperBetaLimit={(Math.PI / 2) * 0.9}
                                             lowerRadiusLimit={20}
                                             upperRadiusLimit={40}
                                             maxZ={500}
                            />
                            <HemisphericLight name="light1" intensity={1} direction={BABYLON.Vector3.Up()} />
                            {ThreePlayingField()}
                            {this.state.field.map(building => {
                                let build = new Building(building);
                                return (
                                    ThreeBuilding(build))})
                            }
                            {ThreeWorker(2, 2, 3, "#a1dfe5", "5")}
                            {ThreeWorker(1, 0, 2, "#ba8479", "6")}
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
                    <Button
                        width="50%"
                        onClick={() => {
                            this.getMoves(8);
                        }}
                    >
                        Move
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