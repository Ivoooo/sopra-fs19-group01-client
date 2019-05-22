import React from "react";
import {BaseContainer} from "../../helpers/layout";
import {withRouter} from "react-router-dom";
import {Button} from "../../views/design/Button";
import {ButtonContainer} from "../../views/design/ButtonContainer"
import {getDomain} from "../../helpers/getDomain";
import {ArcRotateCamera, Cylinder, Engine, HemisphericLight, Scene, StandardMaterial,} from 'react-babylonjs'
import styled from "styled-components";
import * as BABYLON from "babylonjs";
import {ThreeBuilding} from "../../views/design3d/ThreeBuilding";
import {ThreePlayingField} from "../../views/design3d/ThreePlayingField";
import {ThreeWorker} from "../../views/design3d/ThreeWorker";
import {ThreeFieldButton} from "../../views/design3d/ThreeFieldButton";
import Building from "../shared/models/Building";
import Coordinate from "../shared/models/Coordinate";
import {Label} from "../../views/design/Label";
import {IngameHUD, IngameHUDBase} from "../../views/design/IngameHUD";
import {IngameMenu} from "../../views/design/IngameMenu";
import GodSelect from "./GodSelect";
import WaitingScreenOpponent from "./WaitingScreenOpponent";
import GodList from "../shared/models/GodList.js"


const GameForm = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: center;
  height: 80vh;
`;

const ControlForm = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  justify-items: center;
  position: absolute;
  top: 75.5%;
  left: 3%;
  width: 200px;
  height: 80px;
  border-radius: 13px;
  border: 2px solid #633e1d;
  background-color: rgb(247, 234, 224, 0.8);
`;


class Ingame extends React.Component {
    constructor() {
        super();
        this.state = {
            //gameInfos
            gameId: null,
            gameStatus: 'RUNNING',
            player1: null, //always me
            player2: null, //always the opponent
            currentPlayer: 0,
            possibleMoves: [], //Should always (no matter the type of move) contain the coordinates of all the fields that are clickable
            field: [],
            nextTurn: ['PLACE'],
            godsLoaded: false,
            god1: GodList[0],
            god2: GodList[0],

            firstTime: true, //loading the first time, for componentDidMount
            godSelected: false, //once the god have been selected it's true
            workersPlaced: false, // True once all workers have been placed.

            //temporary information for graphical stuff
            worker1Moves: null,
            worker2Moves: null,
            worker1Builds: null,
            worker2Builds: null,
            workerBuilds: [],
            workerMovedById: null, //While it's almost always just one selected guy Prometheus can have potentially both..
                // in the second turn. Also sometimes 'none' can be selected yet (Not sure which heroes this applied to)
            workerMovedByIdHistory: null, //needed to have the option select the other worker (if he was originally possible to click)
            turnStarted: false, //turns to yes when a worker is selected. (So that the fields are clickable and not the worker
            buildingDome: false,
            cooldown: 0,

            //Graphical stuff (meshes)
            workersPlayer1: [], //maybe temporary maybe not
            workersPlayer2: [], //maybe temporary maybe not
            showCircle: false,
            allowedMeshes: [ //List with the Meshes that are reactive to a click by the user
                '3/3l2id5',
                '4/3l3button',
                '1/0l2button'
            ],
            currentMesh: null,
            hover: null,
        };
        this.meshPicked = this.meshPicked.bind(this);
        this.onScenePointerMove = this.onScenePointerMove.bind(this);
        this.findGame();
    }

    /*    ---------- -------------------------------------------
    ---------------------------   UPDATE GAME STATE  -------------------------------+
          ------------------------------------------------------*/

    //converts the game JSON response of the API into the state.
    gameJSONtoState(game) {
        if(game['players'][0]['id'].toString() === localStorage.getItem('id')) {
            this.setState({player1: game['players'][0], player2: game['players'][1], gameStatus: game['status'],
                currentPlayer: game['currentPlayer'], field: game['field']['field'], nextTurn: game['legalActions']});
        }
        else {
            this.setState({player1: game['players'][1], player2: game['players'][0], gameStatus: game['status'],
                currentPlayer: game['currentPlayer'], field: game['field']['field'], nextTurn: game['legalActions']});
        }

        //temporary (?) fix for worker display (ThreeWorker)
        if (this.state.player2 != null) { //in case the opponent instantly abandoned the game.
            this.setState({workersPlayer1: [this.state.player1['workerList'][0], this.state.player1['workerList'][1]],
                workersPlayer2: [this.state.player2['workerList'][0], this.state.player2['workerList'][1]]
            });
        }
        this.getGods();

        //in case the page got refreshed and you don't know what happened last (because the state has been cleared)
        if(this.state.workerMovedById == null) {
            this.restoreState(game);
        }
        //page didn't get refreshed
        else {
            this.getNextMeshes();
        }
    }

    //In case the page got refreshed.
    restoreState(game) {
        //check if still in placing phase
        let workerA1 = this.state.player1['workerList'][0];
        let workerA2 = this.state.player1['workerList'][1];
        if (Ingame.validCoordinates(workerA1) && Ingame.validCoordinates(workerA2)) {
            this.setState({workersPlaced: true});

            let workerB1 = this.state.player2['workerList'][0];
            let workerB2 = this.state.player2['workerList'][1];
            if (!Ingame.validCoordinates(workerB1) || Ingame.validCoordinates(workerB2)) {
                this.finishTurn();
            }
        }

        //
        if (this.state.currentPlayer.toString() === localStorage.getItem('id')) {
            let history = game['actionHistory'][game['actionHistory'].length -1]; //last element
            if (game['actionHistory'].length === 0) {
                this.setState({workerMovedById: [], workerMovedByIdHistory: []});
            }
            //case last turn was opponents
            else if (history['player']['id'].toString() !== localStorage.getItem('id')) {
                this.setState({workerMovedById: [], workerMovedByIdHistory: [], workersPlaced: true});
            }
            //case move
            else if (history.hasOwnProperty('originX')) {
                if (this.state.player1['workerList'][0]['x'] === history['destinationX'] &&
                    this.state.player1['workerList'][0]['y'] === history['destinationY']) {
                    this.setState({workerMovedById: [this.state.player1['workerList'][0]['id']],
                        workerMovedByIdHistory: [this.state.player1['workerList'][0]['id']], workersPlaced: true});
                }
                else {
                    this.setState({workerMovedById: [this.state.player1['workerList'][1]['id']],
                        workerMovedByIdHistory: [this.state.player1['workerList'][1]['id']], workersPlaced: true});
                }
            }
            //case build
            //only demeter and prometheus are possible here since hermes get's overwritten.
            else {
                //case demeter second round to build.
                let olderHistory = [];
                if (game['actionHistory'].length >= 2) {
                    olderHistory = game['actionHistory'][game['actionHistory'].length -2];
                }
                if (olderHistory.hasOwnProperty('originX')) {
                    if (this.state.player1['workerList'][0]['x'] === olderHistory['destinationX'] &&
                        this.state.player1['workerList'][0]['y'] === olderHistory['destinationY']) {
                        this.setState({
                            workerMovedById: [this.state.player1['workerList'][0]['id']],
                            workerMovedByIdHistory: [this.state.player1['workerList'][0]['id']], workersPlaced: true
                        });
                    } else {
                        this.setState({
                            workerMovedById: [this.state.player1['workerList'][1]['id']],
                            workerMovedByIdHistory: [this.state.player1['workerList'][1]['id']], workersPlaced: true
                        });
                    }
                }

                //case demeter first round to build or prometheus in general
                else {
                    let a = [];
                    for(let i = 0; i<2; ++i) {
                        if (Math.abs(this.state.player1['workerList'][i]['x'] - history['destinationX']) <= 1 &&
                            Math.abs(this.state.player1['workerList'][i]['y'] - history['destinationY']) <= 1) {
                            a.push(this.state.player1['workerList'][i]['id']);
                        }
                    }

                    this.setState({workerMovedById: a, workerMovedByIdHistory: a, workersPlaced: true});
                }
            }
        }
        //check if your workers have been placed.
        else {
            this.setState({workerMovedById: [], workerMovedByIdHistory: []});
        }
        this.getNextMeshes();
    }

    //on success: update the this.state.gameId
    //on failure: this.state.gameId = 0 and this.state.gameState = 'DELETED'
    findGame() {
        fetch(`${getDomain()}/users/${localStorage.getItem('id')}`, {
            method: "GET",
        })
            .then(response => {
                console.log(response);
                if (response.ok) {
                    response.json()
                        .then(data => {
                            console.log(data);
                            if(data['challengedInGame'] != null) {
                                this.setState({gameId: data['challengedInGame']});
                            }
                            else {
                                // in case the game got  abandoned.
                                this.props.history.push('/game');
                            }
                        })
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert(`Something went wrong when finding the game.`);
            });
    }

    //use this to continuously update the local gameState
    //needs the game ID and then finds the rest.
    getGame() {
        if (this.state.gameStatus === 'RUNNING') {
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
                    console.log("Something went wrong when getting the game.");
                })
        }
        else {
            this.setState({allowedMeshes: [], possibleMoves: []});
        }

    }

    getGods() {
        let i;
        if (this.state.player1 !== null && this.state.player2 !== null) {
            if (this.state.godsLoaded === false) {
                if (this.state.player1["god"]["name"] === "BASICGOD") {
                    this.setState({god1: "BASICGOD"});
                    this.setState({god2: "BASICGOD"});
                }
                else {
                    for (i=0; i<GodList.length; i++) {
                        if (GodList[i].name === this.state.player1["god"]["name"]) {
                            this.setState({god1: GodList[i]})
                        }
                        else if (GodList[i].name === this.state.player2["god"]["name"]) {
                            this.setState({god2: GodList[i]})
                        }
                    }
                }
            }
            this.setState({godsLoaded: true})
        }
    }


    /*    ---------- -------------------------------------------
    --------------------------- API FUNCTIONS    -------------------------------+
          ------------------------------------------------------*/

    //returns the moves for a specific worker
    getMoves(workerId) { //this.state.player1['workerList'][0]['id']
        fetch(`${getDomain()}/games/${this.state.gameId}/workers?playerId=${localStorage.getItem('id')}&workerId=${workerId}`, {
            method: "GET",
        })
            .then(response => {
                if(response.ok) {
                    response.json()
                        .then(data => {
                            console.log("data");
                            console.log(data);
                            return data;
                        })
                }
                else {
                    throw response;
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when getting all possible moves.");
            })
    }

    //updates Worker1
    updateWorker1Moves() { //this.state.player1['workerList'][0]['id']
        let workerId = this.state.player1['workerList'][0]['id'];
        fetch(`${getDomain()}/games/${this.state.gameId}/workers?playerId=${localStorage.getItem('id')}&workerId=${workerId}`, {
            method: "GET",
        })
            .then(response => {
                if(response.ok) {
                    response.json()
                        .then(data => {

                            //Hermes condition; if there is no place for that worker to move, the back-end may..
                            //return the workers current position. This is needed in the back-end in order to work..
                            //properly (with build in the first turn) but should not be sent to the front-end
                            //So we just filter it out
                            if (this.state.player1['god']['name'] === 'HERMES' && data.length === 1) {
                                if (data[0]['x'] === this.state.player1['workerList'][0]['x'] &&
                                    data[0]['y'] === this.state.player1['workerList'][0]['y'] ) {
                                    this.setState({worker1Moves: []});
                                    return;
                                }
                            }

                            //normal condition
                            this.setState({worker1Moves: data});
                        })
                }
                else {
                    throw response;
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when getting all possible moves.");
            })
    }

    //updates Worker2
    updateWorker2Moves() { //this.state.player1['workerList'][0]['id']
        let workerId = this.state.player1['workerList'][1]['id'];
        fetch(`${getDomain()}/games/${this.state.gameId}/workers?playerId=${localStorage.getItem('id')}&workerId=${workerId}`, {
            method: "GET",
        })
            .then(response => {
                if(response.ok) {
                    response.json()
                        .then(data => {
                            this.setState({worker2Moves: data});
                        })
                }
                else {
                    throw response;
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when getting all possible moves.");
            })
    }

    //gets the builds for the moved worker
    updateBuilds() {
        if (this.state.workerMovedById.length === 0) {
            this.setState({workerMovedById: [this.state.player1['workerList'][0]['id'], this.state.player1['workerList'][1]['id']]});
        }
        for(let i = 0; i < this.state.workerMovedById.length; i++) {
            fetch(`${getDomain()}/games/${this.state.gameId}/buildings?playerId=${localStorage.getItem('id')}&workerId=${this.state.workerMovedById[i]}`, {
                method: "GET",
            })
                .then(response => {
                    if (response.ok) {
                        response.json()
                            .then(data => {
                                console.log(data);
                                if (this.state.workerMovedById[i] === this.state.player1['workerList'][0]['id']) {
                                    this.setState({worker1Builds: data})
                                }
                                else {
                                    this.setState({worker2Builds: data})
                                }
                            });
                    }
                    else {
                        throw response
                    }
                })
                .catch(err => {
                    console.log(err);
                    alert("Something went wrong when getting the builds.");
                })
        }
        if (this.state.workerMovedById.length === 1) {
            if (this.state.workerMovedById[0] === this.state.player1['workerList'][0]['id']) {
                this.setState({worker2Builds: []})
            }
            else {
                this.setState({worker1Builds: []})
            }
        }
    }

    place(x, y)  {
        let workerId;
        if(!Ingame.validCoordinates(this.state.player1['workerList'][0])) {
            workerId = this.state.player1['workerList'][0].id;
        }
        else{
            workerId = this.state.player1['workerList'][1].id;
        }

        fetch(`${getDomain()}/games/${this.state.gameId}/workers`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                workerId: workerId.toString(),
                x: x.toString(),
                y: y.toString(),
                playerId: localStorage.getItem('id'),
                token: localStorage.getItem('token'),
            })
        })
            .then(response => {
                if(!response.ok) {
                    throw response
                }
                else {
                    //Technically you could refresh just after placing the last worker so it won't change turn.
                    //But it's only possible if you're the second person placing.
                    //It's extremely hard to avoid but I made the time-frame as small as possible.
                    response.json()
                        .then(game => {
                            if(game['players'][0]['id'].toString() === localStorage.getItem('id')) {
                                this.setState({player1: game['players'][0], player2: game['players'][1], cooldown: 0});
                            }
                            else {
                                this.setState({player1: game['players'][1], player2: game['players'][0], cooldown: 0});
                            }
                            this.placingPhaseMeshes();
                        });
                }
            })
            .catch(err => {
                console.log(err);
                console.log("Something went wrong when placing.");
            })
    }

    //move a worker
    move(x, y) {
        fetch(`${getDomain()}/games/${this.state.gameId}/workers`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                playerId: localStorage.getItem('id'),
                token: localStorage.getItem('token'),
                x: x.toString(),
                y: y.toString(),
                workerId: this.state.workerMovedById[0].toString()
            })
        })
            .then(response => {
                if(response.ok) {
                    response.json()
                        .then(game =>  {
                            this.setState({worker1Builds: null, worker2Builds: null, worker1Moves: null, worker2Moves: null, turnStarted: false});
                            this.gameJSONtoState(game);
                        })
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when moving");
            })
    }

    //build a building block.
    build(x, y) {
        fetch(`${getDomain()}/games/${this.state.gameId}/buildings`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                playerId: localStorage.getItem('id'),
                token: localStorage.getItem('token'),
                x: x.toString(),
                y: y.toString(),
                buildDome: this.state.buildingDome
            })
        })

            .then(response => {
                if(response.ok) {
                    response.json()
                        .then(game => {
                            //If unsure who moved we need to find out.
                            if (this.state.workerMovedById.length !== 1) {
                                let a = [];
                                for (let i = 0; i < this.state.worker1Builds.length; i++) {
                                    if(this.state.worker1Builds[i].x === x && this.state.worker1Builds[i].y === y) {
                                        a.push(this.state.player1['workerList'][0]['id']);
                                        break;
                                    }
                                }
                                for (let i = 0; i < this.state.worker2Builds.length; i++) {
                                    if(this.state.worker2Builds[i].x === x && this.state.worker2Builds[i].y === y) {
                                        a.push(this.state.player1['workerList'][1]['id']);
                                        break;
                                    }
                                }
                                this.setState({workerMovedById: a, workerMovedByIdHistory: a});
                            }

                            this.setState({worker1Builds: null, worker2Builds: null, worker1Moves: null, worker2Moves: null});
                            this.gameJSONtoState(game)
                        })
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when building.");
            })
    }

    //finishes your turn.
    finishTurn() {
        fetch(`${getDomain()}/games/${this.state.gameId}/currentPlayer`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                token: localStorage.getItem('token'),
                playerId: localStorage.getItem('id')
            })
        })
            .then(response => {
                if(response.ok) {
                    response.json()
                        .then(game =>  {
                            this.setState({workerMovedById: [], workerMovedByIdHistory: [], turnStarted: false,
                                allowedMeshes: [], possibleMoves: [], worker1Builds: null, worker2Builds: null,
                                worker1Moves: null, worker2Moves: null});
                            this.gameJSONtoState(game);
                        })
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when finishing the turn.");
            })
    }

    //todo process .json() if something decent is returned. - not a high priority
    //Deletes the game if it is currently running. (FINISHED does not count as running.
    //If the game has ended (FINISHED / DELETED) deletes your player in the back-end and redirects you to /game
    leaveGame() {
        if(this.state.gameStatus === 'RUNNING') {
            fetch(`${getDomain()}/games/${this.state.gameId}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    userToken: localStorage.getItem("token"),
                    userId :localStorage.getItem('id')
                })
            })
                .then(response => {
                    if(!response.ok) {
                        throw response
                    }
                })
                .catch(err => {
                    console.log(err);
                    alert("Something went wrong when cancelling the game.");
                });
        }
        else {
            fetch(`${getDomain()}/games/${this.state.gameId}/players?playerId=${localStorage.getItem('id')}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    playerId: localStorage.getItem('id'),
                    token: localStorage.getItem('token'),
                })
            })
                .then(response => {
                    if(!response.ok) {
                        throw response
                    }
                    else {
                        this.props.history.push('/game');
                    }
                })
                .catch(err => {
                    console.log(err);
                    alert("Something went wrong when deleting the PlayerId (leaving the game).");
                });
        }
    }

    //Updates the game to a saved quick game state
    quickGame() {
        fetch(`${getDomain()}/quickgame/${this.state.gameId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                playerId: localStorage.getItem('id'),
                token: localStorage.getItem('token'),
            })
        })
            .then(response => {
                if(!response.ok) {
                    throw response
                }
                else {
                    //todo quickgame doesn't work perfectly yet. (Not sure if a front-end problem but I think so.). I think setState should
                    //..include {field: []} but then an error is thrown. We need to find a way to render the level of the field & workers
                    //only after the new map got loaded I think.
                    //The easiest solution may be to just setState the pre-made quickGame-map since it's always the same. (I think?)
                    //otherwise getGame() but only update the field?
                    if (Date.now() - this.state.cooldown > 1000) {
                        this.setState({
                            workerMovedById: [], field: [], workerMovedByIdHistory: [], turnStarted: false,
                            allowedMeshes: [], possibleMoves: [], worker1Builds: null, worker2Builds: null,
                            worker1Moves: null, worker2Moves: null, player1: null, player2: null,
                            currentPlayer: 0, nextTurn: ['MOVE'], cooldown: Date.now()
                        });
                    }
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when calling quickgame the game.");
            });
        console.log(this.state);
    }


    /*    ---------- -------------------------------------------
    ---------------------------   UPDATE MESHES  -------------------------------+
          ------------------------------------------------------*/

    //returns true if the coordinates of the worker are in range
    static validCoordinates(worker) {
        return 0 <= worker['x'] && worker['x'] < 5 && 0 <= worker['y'] && worker['y'] < 5;
    }

    //Sets the next possible moves into state.allowedMeshes & state.possibleMoves.
    getNextMeshes() {
        //If it's my turn, the game is running and the gods are selected.
        if ((this.state.currentPlayer.toString() === localStorage.getItem('id')) && this.state.godSelected
                && this.state.gameStatus === 'RUNNING') {
            if (this.state.workersPlaced) {
                if (!this.state.turnStarted) {
                    let allResponses = true;
                    let meshes = [];
                    let possible = [];
                    if (this.state.nextTurn.length === 1 && this.state.nextTurn[0] === 'FINISH') {
                        this.finishTurn();
                        return;
                    }

                    //Hermes condition
                    if (this.state.player1['god']['name'] === 'HERMES' && this.state.nextTurn.length === 2) {
                        this.setState({workerMovedById: [], workerMovedByIdHistory: []})
                    }

                    if (this.state.nextTurn.includes('BUILD')) {
                        if (this.state.worker1Builds != null && this.state.worker2Builds != null) {
                            let b = this.buildingPhaseMeshes();
                            meshes.push(...b[0]);
                            possible.push(...b[1]);
                        }
                        else {
                            this.updateBuilds();
                            allResponses = false;
                        }
                    }
                    if (this.state.nextTurn.includes('MOVE')) {
                        if (this.state.worker1Moves != null && this.state.worker2Moves != null) {
                            let a = this.movingPhaseMeshes();
                            meshes.push(...a[0]);
                            possible.push(...a[1]);
                        }
                        else {
                            //could potentially update this to only update the necessary one, but most of the time both are needed anyway so..
                            this.updateWorker1Moves();
                            this.updateWorker2Moves();
                        }
                    }
                    if (allResponses) {
                        this.setState({possibleMoves: possible, allowedMeshes: meshes, cooldown: 0});
                    }
                }
            } else {
                this.placingPhaseMeshes();
            }
        }
    }

    //Returns the correct Meshes for the Moving phase.
    //returns in the style of [possibleMoves, allowedMeshes]
    movingPhaseMeshes() {
        let meshes = [];
        let possible = [];
        if (this.state.workerMovedById.length === 0 || this.state.workerMovedById.includes(this.state.player1['workerList'][0]['id'])) {
            if (this.state.worker1Moves.length !== 0) {
                meshes.push(this.workerMesher(this.state.player1['workerList'][0]));
                possible.push(this.state.player1['workerList'][0]);
            }
        }
        if (this.state.workerMovedById.length ===0 || this.state.workerMovedById.includes(this.state.player1['workerList'][1]['id'])) {
            if (this.state.worker2Moves.length !== 0) {
                meshes.push(this.workerMesher(this.state.player1['workerList'][1]));
                possible.push(this.state.player1['workerList'][1]);
            }
        }
        return [meshes, possible];
    }

    //Returns the correct Meshes for the Building phase.
    //returns in the style of [possibleMoves, allowedMeshes]

    buildingPhaseMeshes() {
        let meshes = [];
        let possible = [];
        let a = [];
        if (this.state.worker1Builds.length === 0 && this.state.worker2Builds.length !== 0) {
            a = this.state.worker2Builds
        }
        else if (this.state.worker1Builds.length !== 0 && this.state.worker2Builds.length === 0) {
            a = this.state.worker1Builds
        }
        else {
            a = this.state.worker1Builds.concat(this.state.worker2Builds);

            //TODO concat and then delete is inefficient, maybe update but low priority (deletion happens 3 times at most)
            for(let i=0; i<a.length; ++i) {
                for(let j=i+1; j<a.length; ++j) {
                    if(a[i].x === a[j].x && a[i].y === a[j].y)
                        a.splice(j--, 1);
                }
            }
        }

        a.forEach(item => {
            meshes.push(this.moveMesher(item));
            possible.push(item);
        });

        return [meshes, possible];
    }

    //If in placing phase:
    //Sets the next possible moves into state.allowedMeshes & state.possibleMoves.
    placingPhaseMeshes() {
        let workerA1 = this.state.player1['workerList'][0];
        let workerA2 = this.state.player1['workerList'][1];
        let workerB1 = this.state.player2['workerList'][0];
        let workerB2 = this.state.player2['workerList'][1];

        //check if both of yours have been placed.
        if (Ingame.validCoordinates(workerA1) && Ingame.validCoordinates(workerA2)) {
            this.setState({workersPlaced: true});
            this.finishTurn();
        }
        else { //my turn (checked in getNextMeshes()) and not all of my workers placed.
            this.setState({nextTurn: ['PLACE']});
            let meshes = [];
            let possible = [];
            this.state.field.forEach(item => {
                //if there is no worker on that tile.
                if ((workerA1['x'] !== item['x'] || workerA1['y'] !== item['y']) &&
                        (workerA2['x'] !== item['x'] || workerA2['y'] !== item['y']) &&
                        (workerB1['x'] !== item['x'] || workerB1['y'] !== item['y']) &&
                        (workerB2['x'] !== item['x'] || workerB2['y'] !== item['y'])) {
                    meshes.push(Ingame.buildingMesher(item));
                    possible.push(item);
                }
            });
            this.setState({possibleMoves: possible});
            this.setState({allowedMeshes: meshes});
        }
    }

    /*    ---------- -------------------------------------------
    ---------------------------   GRAPHICAL FUNCTIONS  -------------------------------+
          ------------------------------------------------------*/

    //updates allowedMeshes to the required fields.
    onWorkerClick(workerMesh) {
        console.log(this.state);
        this.setState({turnStarted: true});
        let worker = Ingame.workerParser(workerMesh);
        let possible = [];
        let allowed = [];
        if (worker[3] === this.state.player1['workerList'][0]['id']) {
            possible = this.state.worker1Moves;
            //makes the other worker clickable
            if(this.state.workerMovedByIdHistory.length === 0 ||
                    this.state.workerMovedByIdHistory.includes(this.state.player1['workerList'][1]['id'])) {
                if (this.state.worker2Moves.length !== 0) {
                    //do NOT use push - for some reason this.state.worker1Moves gets pushed on then as well
                    possible = possible.concat([this.state.player1['workerList'][1]]);
                    allowed = [this.workerMesher(this.state.player1['workerList'][1])];
                }
            }
        }
        else {
            possible = this.state.worker2Moves;

            //makes the other worker clickable
            if(this.state.workerMovedByIdHistory.length === 0 ||
                    this.state.workerMovedByIdHistory.includes(this.state.player1['workerList'][0]['id'])) {
                if (this.state.worker1Moves.length !== 0) {
                    possible = possible.concat([this.state.player1['workerList'][0]]);
                    allowed = [this.workerMesher(this.state.player1['workerList'][0])];
                }
            }
        }
        //length -1 because the last one is the worker
        let x = allowed.length;
        for(let i = 0; i < (possible.length - x); ++i) {
            allowed.push(this.moveMesher(possible[i]));
        }
        this.setState({possibleMoves: possible, allowedMeshes: allowed, workerMovedById: [worker[3]], turnStarted: true, cooldown: 0});
        console.log(this.state);
    }

    onFieldClick(fieldMesh) {
        console.log(this.state);
        let [x,y] = Ingame.buildingParser(fieldMesh);

        //for some time you were able to  click on the field one of your worker is placed on (to change the worker)
        //but now this shouldn't happen anymore. But better save than sorry.
        if (this.state.player1['workerList'][0]['x'] === x && this.state.player1['workerList'][0]['y'] === y) {
            this.onWorkerClick(this.workerMesher(this.state.player1['workerList'][0]));
        }
        else if (this.state.player1['workerList'][1]['x'] === x && this.state.player1['workerList'][1]['y'] === y) {
            this.onWorkerClick(this.workerMesher(this.state.player1['workerList'][1]));
        }

        //normal routine below:
        else if(this.state.nextTurn.includes("PLACE")) {
            this.place(x,y);
        }
        else if(this.state.turnStarted === true) {
            this.move(x,y);
        }
        else {
            this.build(x,y, false);
        }
        console.log(this.state);
    }

    onGeneralClick(fieldMesh) {
        //The one second cooldown should technically never be needed as it resets once the new gameState has been
        //loaded but maybe a package get's dropped or some other error occurs and it never get's reset.
        if (Date.now() - this.state.cooldown > 1000) {
            this.setState({allowedMeshes: [], possibleMoves: [], cooldown: Date.now()});
            if (fieldMesh.substr(5) === 'button') {
                this.onFieldClick(fieldMesh);
            }
            else {
                this.onWorkerClick(fieldMesh);
            }
        }
    }

    //Function that gets the level of a building in the field (to render things on top of the building)
    GetLevelAtCord(x, y) {
        if (0 <= 5*y+x && 5*y+x < 25) {
            return this.state.field[5*y+x].level; //no idea at all why y and x need to be swapped - Ivo
        }
        return 0;
    }

    //Converts the JSON worker data into the mesh ('3/3l2id5' or '-1/-1l0id5')
    //Note: also works if the worker has not been placed yet.
    workerMesher(worker) {
        let str = worker.x.toString() + '/' + worker.y.toString() + 'l';
        let lvl = this.GetLevelAtCord(worker.x, worker.y);
        return(str + lvl.toString() + 'id' +worker.id.toString());
    }

    moveMesher(move) {
        let str = move.x.toString() + '/' + move.y.toString() + 'l' + this.GetLevelAtCord(move.x, move.y).toString() + 'button';
        return(str);
    }

    //Converts the JSON building data into the mesh '4/3l3button'
    static buildingMesher(building) {
        let str = building.x.toString() + '/' + building.y.toString() + 'l' + building.level.toString() + 'button';
        return(str);
    }

    // Translates the name of a building into position and level
    static buildingParser(name) {
        let xCord = parseInt(name.charAt(0), 10);
        let yCord = parseInt(name.charAt(2), 10);
        let level = parseInt(name.charAt(4), 10);

        return [xCord, yCord, level]
    }

    // Translates the name of a worker into position, level and id
    static workerParser(name) {
        let xCord = parseInt(name.charAt(0), 10);
        let yCord = parseInt(name.charAt(2), 10);
        let level = parseInt(name.charAt(4), 10);
        let id = parseInt(name.substr(7), 10);

        return [xCord, yCord, level, id]
    }

    //This is the function that manages the whole behavior of the interactive part of our front end
    meshPicked(mesh) {
        if (this.state.allowedMeshes.indexOf(mesh.name) !== -1) {
            console.log('clicked on: ', mesh.name, this.state);
            this.onGeneralClick(mesh.name);
        }
        else {
            console.log('ignoring clicks on:', mesh.name, this.state);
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
            console.log(mesh.name);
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

    //Returns a string of what you are supposed to do / what's happening.
    turnMessage() {
        if (this.state.gameStatus === 'FINISHED') {
            if (this.state.currentPlayer.toString() === localStorage.getItem('id')) {
                return 'YOU WON THE GAME';
            }
            else {
                return 'OH NO YOU LOST';
            }
        }
        else if(this.state.gameStatus === 'DELETED') {
            return 'OH NO THE GAME HAS BEEN ABANDONED.'
        }
        else {
            if (this.state.currentPlayer.toString() === localStorage.getItem('id')) {
                if(this.state.nextTurn.length === 1) {
                    return 'Your next move is: '+ this.state.nextTurn[0];
                }
                else {
                    return 'Your next possible moves are: ' + this.state.nextTurn[0] + ' or ' + this.state.nextTurn[1];
                }
            }
            else {
                return 'Please wait for your opponent.';
            }
        }
    }

    //Atlas can build a dome at any level.
    atlasButton() {
        if (this.state.player1 != null) { //once mounted.
            if (this.state.player1['god']['name'] === 'ATLAS' && this.state.nextTurn.includes('BUILD') &&
                this.state.currentPlayer.toString() === localStorage.getItem('id')) {
                return(
                    <ControlForm>
                        <Button
                            width="50%"
                            onClick={() => {
                                this.setState({buildingDome: !this.state.buildingDome})
                            }}
                        >
                            Building Dome: {this.state.buildingDome.toString()}
                        </Button>
                    </ControlForm>
                )
            }
        }
    }

    //displays a finish Turn button IF it is needed. (Only 1 god I think.)
    displayFinishTurn() {
        if (this.state.nextTurn.length > 1 && this.state.nextTurn.includes('FINISH') &&
                this.state.currentPlayer.toString() === localStorage.getItem('id')
                && this.state.gameStatus === 'RUNNING') {
            return(
                <ControlForm>
                    <Button
                        width="50%"
                        onClick={() => {
                            this.finishTurn();
                        }}
                    >
                        Finish Turn
                    </Button>
                </ControlForm>
            )
        }
    }

    //Button to leave or abandon the game.
    //Displays the appropriate message.
    displayLeaveGame() {
        let a = 'ABANDON THE GAME';
        if (this.state.gameStatus !== 'RUNNING') {
            a = 'LEAVE THE GAME'
        }
        return (
            <Button
                width="50%"
                onClick={() => {
                    this.leaveGame();
                }}
            >
                {a}
            </Button>
        )
    }

    displayHUD() {
        if (this.state.god1 === "BASICGOD") {
            return (
                <IngameHUDBase message={this.turnMessage()}/>
            )
        }
        else {
            return (
                <IngameHUD godPlayer1={this.state.god1}
                           godPlayer2={this.state.god2}
                           message={this.turnMessage()}
                />
            )
        }
    }

    //displays the quick game button
    displayQuickGame() {
        //only does so if it's your turn, it can be buggy if the other person calls quickgame on you (like if
        //turnStarted is True.
        if (this.state.currentPlayer.toString() === localStorage.getItem('id') && this.state.gameStatus === 'RUNNING' ) {
            return(
                <Button
                    width="50%"
                    onClick={() => {
                        this.quickGame();
                    }}
                >
                    Quickgame
                </Button>
            )

        }
    }

    //returns true if the gods have been selected
    //returns false if the gods still need to be decided
    checkGodSelect() {
        if (this.state.godSelected) {
            return true;
        }
        if(this.state.player1 != null && this.state.player2 != null) { //once they mounted.
            if(this.state.player1['god'] === null || this.state.player2['god'] === null) {
                return false;
            }
            else {
                this.setState({godSelected: true});
                return true;
            }
        }
        return true; //can happen while not mounted yet.
    }

    /*    ---------- -------------------------------------------
    ---------------------------  MOUNT & RENDER  -------------------------------+
          ------------------------------------------------------*/
    componentDidMount() {
        if (this.firstTime) {
            this.getGame();
            this.setState({firstTime: false})
        }
        if (this.state.gameStatus === 'RUNNING') {
            this.interval = setInterval(() => this.getGame() , 1000); //to trigger reloading
        }

    }

    componentWillUnmount() { //to prevent errors when constantly reloading
        if (this.state.gameStatus === 'RUNNING') {
            clearInterval(this.interval);
        }
    }


    render() {
        if(this.state.gameStatus === 'PENDING') {
            this.props.history.push('/game');
        }
        else if(!this.checkGodSelect()) {
            this.props.history.push('/game/godSelect');
        }


        //game
        return (
            <BaseContainer>
                <GameForm>
                    {this.displayHUD()}
                    <IngameMenu QG={()=>{this.quickGame()}}
                                Abandon={this.displayLeaveGame()}
                        />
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
                            useClonedMeshhMap={true}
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
                                    <ThreeBuilding key={build.x.toString() + build.y.toString() + "full"}
                                                   building={build}/>
                                                   )
                            })}
                            {this.state.workersPlayer1.map(worker => {
                                if(Ingame.validCoordinates(worker) && this.state.field.length !== 0) {
                                    return (
                                        <ThreeWorker x={worker.x} y={worker.y} level={this.GetLevelAtCord(worker.x, worker.y)} color={"#a1dfe5"} id={worker.id}/>
                                    )
                                }
                            })}
                            {this.state.workersPlayer2.map(worker => {
                                if(Ingame.validCoordinates(worker) && this.state.field.length !== 0) {
                                    return (
                                        <ThreeWorker x={worker.x} y={worker.y} level={this.GetLevelAtCord(worker.x, worker.y)} color={"#ffb5a7"} id={worker.id}/>
                                    )
                                }
                            })}
                            {this.state.possibleMoves.map(move => {
                                if(this.state.field.length !== 0) {
                                    let level = this.GetLevelAtCord(move.x, move.y);
                                    return (
                                        <ThreeFieldButton key={move.x.toString()+move.y.toString()+"b"}
                                                          x={move.x}
                                                          y={move.y}
                                                          level={level}
                                        />
                                    )
                                }
                            })}
                        </Scene>
                    </Engine>
                </GameForm>
                    {this.displayFinishTurn()}
                    {this.atlasButton()}
            </BaseContainer>
        );
    }
}

//Button that was used to test the field.
/*<Button
                        width="50%"
                        onClick={() => {
                            this.setState({field: [
                                    {
                                        "level": 2,
                                        "blocked": true,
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
                                ]})
                        }}
                    >
                        Test the field.
                    </Button>*/


/**
 * You can get access to the history object's properties via the withRouter.
 * withRouter will pass updated match, location, and history props to the wrapped component whenever it renders.
 */
export default withRouter(Ingame);