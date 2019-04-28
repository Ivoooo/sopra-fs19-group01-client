import React from "react";
import { BaseContainer } from "../../helpers/layout";
import { withRouter } from "react-router-dom";
import { Button } from "../../views/design/Button";
import { ButtonContainer } from "../../views/design/ButtonContainer"
import {getDomain} from "../../helpers/getDomain";
import {
    Engine,
    Scene,
    ArcRotateCamera,
    HemisphericLight,
} from 'react-babylonjs'
import styled from "styled-components";
import * as BABYLON from "babylonjs";
import GodSelect from "./GodSelect";
import { ThreeBuilding } from "../../views/design3d/ThreeBuilding";
import { ThreePlayingField } from "../../views/design3d/ThreePlayingField";
import { ThreeWorker } from "../../views/design3d/ThreeWorker";
import { ThreeFieldButton } from "../../views/design3d/ThreeFieldButton";
import Building from "../shared/models/Building";
import Coordinate from "../shared/models/Coordinate";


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
                '3/3l2id5',
                '4/3l3button'
            ],
            currentMesh: null,

            hover: null, //todo only make it hover-able is the worker is able to move.
            gameId: null,
            gameType: 'BASIC',
            gameStatus: 'RUNNING',
            player1: {god: null}, //always me
            player2: {god: null}, //always the opponent
            currentPlayer: 0,
            actionHistory: null,
            fieldId: null,
            possibleMoves: [{"x": 1, "y": 0}, {"x": 0, "y": 1}, {"x": 2, "y": 0}], //Should always (no matter the type of move) contain the coordinates of all the fields that are clickable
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
        this.onScenePointerMove = this.onScenePointerMove.bind(this);
        //this.findGame(); //todo shouldn't be commented out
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

        //create the meshes
        let a = [this.workerMesher(this.state.player1['workerList'][0])];
        a.push(this.workerMesher(this.state.player1['workerList'][1]));
        this.state.field.forEach(item => {
           a.push(this.buildingMesher(item));
        });
        this.setState({allowedMeshes: a})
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

    //TODO make this one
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

    move(workerId, old_x, old_y, x, y) {
        fetch(`${getDomain()}/games/${this.state.gameId}/workers?playerId=${localStorage.getItem('id')}&x=${x}&y=${y}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: workerId,
                x: old_x,
                y: old_y,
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

    //todo I think this worked but I'm not sure anymore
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

    //todo I think this worked but I'm not sure anymore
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

    //TODO delete this once game is properly implemented
    logout() {
        localStorage.clear();
        this.props.history.push("/login");
    }

    //TODO Write function that defines which meshes can be clicked -> Maybe we need a function that creates mesh names from different object infos
    updateAllowedMeshes() {

    }


    //Function that gets the level of a building in the field (to render things on top of the building)
    GetLevelAtCord(x, y) {
        let buildings = this.state.field.map( building => { return new Building(building)});
        //todo pretty sure this forloop can just made solved using math (5*x + y -1)
        for (let i = 0, l = buildings.length; i < l; i++) {
            let building = buildings[i];
            if (building.x === x && building.y === y) {
                return building.level;
            }
        }
        return 0; //in case they are at -1/-1 (not placed yet)
    }

    //Converts the JSON worker data into the mesh ('3/3l2id5' or '-1/-1l0id5')
    //Note: also works if the worker has not been placed yet.
    //todo päde bitte luege obs dir passt
    workerMesher(worker) {
        let str = worker.x.toString() + '/' + worker.y.toString() + 'l';
        let lvl = this.GetLevelAtCord(worker.x, worker.y);
        return(str + lvl.toString() + 'id' +worker.id.toString());
    }

    //Converts the JSON building data into the mesh '4/3l3button'
    //todo päde bitte luege obs dir passt
    buildingMesher(building) {
        let str = building.x.toString() + '/' + building.y.toString() + 'l' + building.level.toString() + 'button';
        return(str);
    }


    // Translates the name of a building into position and level
    buildingParser(mesh) {
        let xCord = parseInt(mesh.name.charAt(0), 10);
        let yCord = parseInt(mesh.name.charAt(2), 10);
        let level = parseInt(mesh.name.charAt(4), 10);

        return [xCord, yCord, level]
    }

    // Translates the name of a worker into position, level and id
    workerParser(mesh) {
        let xCord = parseInt(mesh.name.charAt(0), 10);
        let yCord = parseInt(mesh.name.charAt(2), 10);
        let level = parseInt(mesh.name.charAt(4), 10);
        let id = parseInt(mesh.name.substr(7), 10);

        return [xCord, yCord, level, id]
    }

    //TODO Function that defines the names of meshes that are clickable (Patrick)
    // 2 cases: either worker is clickable (form: {x}/{y}l{l}id{id})
    // or button that was rendered on top of building is clickable (form: {x}/{y}l{l}button
    getAllowedMeshes() {

    }

    //This is the function that manages the whole behavior of the interactive part of our front end
    //TODO write code that decides what to do on click --> Probably some state that renders a popup
    // 2 cases: click on worker: renders popup to decide what to do (build or move)
    // click on building button: 2 cases: If move was chosen before --> request to move worker to position
    //                                     If build was chosen in popup --> request to build at position
    meshPicked(mesh) {
        if (this.state.allowedMeshes.indexOf(mesh.name) !== -1) {
            this.setState((state) => ({
                ...state,
                showCircle: true,
            }));
        }
        else {
            console.log('ignoring clicks on:', mesh.name, this.state)
        }
    }


    //Function to highlight all objects with possible interaction on hover
    onScenePointerMove(pointerInfo, scene) {
        let mesh = pointerInfo.pickInfo.pickedMesh;
        let hl = new BABYLON.HighlightLayer("hover", scene);

        if (this.state.hover === null) {
            this.setState({hover: hl});
        }
        if (mesh !== null) {
            if (this.state.currentMesh === null) {
                this.setState({currentMesh: mesh});
            }
            if (mesh.name !== this.state.currentMesh.name) {
                if (this.state.hover.hasMesh(this.state.currentMesh)) {
                    this.state.hover.removeMesh(this.state.currentMesh);
                }
                this.setState({currentMesh: mesh});
                if (this.state.allowedMeshes.indexOf(mesh.name) !== -1) {
                    this.state.hover.addMesh(this.state.currentMesh, BABYLON.Color3.FromHexString("#f8e2be"));
                }
            }
        }
    }



    componentDidMount() {
        // this.interval = setInterval(() => this.getGame() , 1000); //to trigger reloading //todo shouldn't be commented out
    }

    componentWillUnmount() { //to prevent errors when constantly reloading
        clearInterval(this.interval);
    }
    

    render() {
        //TODO implement god support? (should mostly be done in backend. Ivo)
        //TODO implement 'FINISHED' support. (ivo)
        //TODO implement part that renders workers (Patrick)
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
                            id={"InGame"}
                            ambientColor={new BABYLON.Color3.FromHexString("#a1dfe5")}
                            clearColor={new BABYLON.Color3.FromHexString("#fefdfb")}
                            fogMode={3}
                            fogStart={30}
                            fogEnd={100}
                            fogColor={new BABYLON.Color3.FromHexString("#fefdfb")}
                            onMeshPicked={this.meshPicked}
                            onScenePointerMove={this.onScenePointerMove}
                            constantlyUpdateMeshUnderPointer={true}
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
                                    <ThreeBuilding  key={build.x.toString()+build.y.toString()+"full"}
                                                    building={build}/>
                                )
                            })}
                            <ThreeWorker x={3} y={3} level={2} color={"#a1dfe5"} id={"5"}/>
                            {this.state.possibleMoves.map(move => {
                                let cord = new Coordinate(move);
                                let level = this.GetLevelAtCord(cord.x, cord.y);
                                return (
                                    <ThreeFieldButton key={cord.x.toString()+cord.y.toString()+"b"}
                                                      x={cord.x}
                                                      y={cord.y}
                                                      level={level}
                                    />
                                    )
                            })}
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
                            this.buildingMesher(this.state.field[0])
                        }}
                    >
                        Ivo Test stuff (to test functions)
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