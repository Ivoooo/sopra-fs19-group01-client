import React from "react";
import {BaseContainer} from "../../helpers/layout";
import {withRouter} from "react-router-dom";
import {Button} from "../../views/design/Button";
import {ButtonContainer} from "../../views/design/ButtonContainer"
import {getDomain} from "../../helpers/getDomain";
import {ArcRotateCamera, Engine, HemisphericLight, Scene,} from 'react-babylonjs'
import styled from "styled-components";
import * as BABYLON from "babylonjs";
import {ThreeBuilding} from "../../views/design3d/ThreeBuilding";
import {ThreePlayingField} from "../../views/design3d/ThreePlayingField";
import {ThreeWorker} from "../../views/design3d/ThreeWorker";
import {ThreeFieldButton} from "../../views/design3d/ThreeFieldButton";
import Building from "../shared/models/Building";
import Coordinate from "../shared/models/Coordinate";
import {Label} from "../../views/design/Label";
import GodSelect from "./GodSelect";
import WaitingScreenOpponent from "./WaitingScreenOpponent";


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
            //gameInfos
            gameId: null,
            gameType: 'BASIC',
            gameStatus: 'RUNNING',
            player1: null, //always me
            player2: null, //always the opponent
            currentPlayer: 0,
            actionHistory: null,
            fieldId: null,
            possibleMoves: [], //Should always (no matter the type of move) contain the coordinates of all the fields that are clickable
            field: [],
            nextTurn: ['BUILD'],

            firstTime: true, //loading the first time, for componentDidMount
            godSelected: false, //once the god have been selected it's true
            workersPlaced: false, // True once all workers have been placed.


            //temporary information for graphical stuff
            worker1Moves: [],
            worker2Moves: [],
            workerBuilds: [],
            workerMovedById: null, //the worker that was moved and now needs to build.
            turnStarted: false, //turns to yes when a worker is selected. (So that the fields are clickable and not the worker


            //Graphical stuff (meshes)
            workersPlayer1: [], //maybe temporary maybe not
            workersPlayer2: [], //maybe temporary maybe not

            showCircle: false,
            allowedMeshes: [ //List with the Meshes that are reactive to a click by the user
                '3/3l2id5',
                '4/3l3button'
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
        console.log(game);
        this.setState({gameType: game['gameType'], gameStatus: game['status'],
            currentPlayer: game['currentPlayer'], actionHistory: game['actionHistory'], fieldId: game['field']['ide'],
            field: game['field']['field'], nextTurn: game['legalActions']});
        if(game['players'][0]['id'].toString() === localStorage.getItem('id')) {
            this.setState({player1: game['players'][0], player2: game['players'][1]});
        }
        else {
            this.setState({player1: game['players'][1], player2: game['players'][0]});
        }

        //temporary (?) fix for worker display (ThreeWorker)
        this.setState({workersPlayer1: [this.state.player1['workerList'][0], this.state.player1['workerList'][1]],
            workersPlayer2: [this.state.player2['workerList'][0], this.state.player2['workerList'][1]]
        });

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
                alert("Something went wrong when getting all possible moves: " + err.msg);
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
                            this.setState({worker1Moves: data});
                        })
                }
                else {
                    throw response;
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when getting all possible moves: " + err.msg);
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
                alert("Something went wrong when getting all possible moves: " + err.msg);
            })
    }

    //gets the builds for the moved worker
    updateBuilds() {
        fetch(`${getDomain()}/games/${this.state.gameId}/buildings?playerId=${localStorage.getItem('id')}&workerId=${this.state.workerMovedById}`, {
            method: "GET",
        })
            .then(response => {
                if(response.ok) {
                    response.json()
                        .then(data => {
                            console.log(data);
                            this.setState({workerBuilds: data});
                        })
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when getting the builds: " + err.msg);
            })
    }

    place(x, y)  {
        let workerId;
        if(!Ingame.validCoordinates(this.state.player1['workerList'][0])) {
            workerId = this.state.player1['workerList'][0].id;
        }
        else{
            workerId = this.state.player1['workerList'][1].id;
        }

        fetch(`${getDomain()}/games/${this.state.gameId}/workers?workerId=${workerId}&x=${x}&y=${y}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
        })
            .then(response => {
                if(response.ok) {
                    this.finishTurn();
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when placing.");
            })
    }

    //move a worker
    move(x, y) {
        fetch(`${getDomain()}/games/${this.state.gameId}/workers?playerId=${localStorage.getItem('id')}&x=${x}&y=${y}&selectedWorkerId=${this.state.workerMovedById}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
        })
            .then(response => {
                if(response.ok) {
                    response.json()
                        .then(game =>  {
                            this.setState({turnStarted: false});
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
    build(x, y, dome=false) {
        fetch(`${getDomain()}/games/${this.state.gameId}/buildings?playerId=${localStorage.getItem('id')}&x=${x}&y=${y}&buildDome=${dome}`, {
            method: "PUT",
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
                alert("Something went wrong when building: " + err.msg);
            })
    }

    //finishes your turn.
    finishTurn() {
        fetch(`${getDomain()}/games/${this.state.gameId}/currentPlayer?userId=${localStorage.getItem('id')}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                userToken: localStorage.getItem('token'),
            })
        })
            .then(response => {
                if(response.ok) {
                    response.json()
                        .then(game =>  {
                            this.setState({turnStarted: false, allowedMeshes: [], possibleMoves: []});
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

    //todo process .json() if something decent is returned.
    //Deletes the game if it is currently running. (FINISHED does not count as running.
    //If the game has ended (FINISHED / DELETED) deletes your player in the back-end and redirects you to /game
    leaveGame() {
        if(this.state.gameStatus === 'RUNNING') {
            fetch(`${getDomain()}/games/${this.state.gameId}?userId=${localStorage.getItem('id')}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    userToken: localStorage.getItem("token"),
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
                    alert("Something went wrong when cancelling the game.");
                });
        }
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
                    //this.setState({allowedMeshes: [], possibleMoves: []}); todo check if this would boost or worsen performance.
                    let meshes = [];
                    let possible = [];
                    if (this.state.nextTurn.length === 1 && this.state.nextTurn[0] === 'FINISH') {
                        this.finishTurn();
                        return;
                    }
                    if (this.state.nextTurn.includes('MOVE')) { //a.push(...this.dubby());
                        let a = this.movingPhaseMeshes();
                        meshes.push(...a[0]);
                        possible.push(...a[1]);
                    }

                    if (this.state.nextTurn.includes('BUILD')) {
                        let b = this.buildingPhaseMeshes();
                        meshes.push(...b[0]);
                        possible.push(...b[1]);
                    }
                    this.setState({possibleMoves: possible}); //todo check if they can be updated at the same time. (And performance wise it's better?)
                    this.setState({allowedMeshes: meshes});
                }
            } else {
                this.placingPhaseMeshes()
            }
        } else {
            this.setState({allowedMeshes: [], possibleMoves: []})
        }
    }

    //Returns the correct Meshes for the Moving phase.
    //returns in the style of [possibleMoves, allowedMeshes]
    movingPhaseMeshes() {
        let meshes = [];
        let possible = [];
        this.updateWorker1Moves();
        this.updateWorker2Moves();
        console.log(this.state.worker1Moves);
        console.log(this.state.worker2Moves);
        if (this.state.worker1Moves.length !== 0) {
            meshes.push(this.workerMesher(this.state.player1['workerList'][0]));
            possible.push(this.state.player1['workerList'][0]);
        }
        if (this.state.worker2Moves.length !== 0) {
            meshes.push(this.workerMesher(this.state.player1['workerList'][1]));
            possible.push(this.state.player1['workerList'][1]);
        }
        return [meshes, possible];
    }

    //Returns the correct Meshes for the Building phase.
    //returns in the style of [possibleMoves, allowedMeshes]
    buildingPhaseMeshes() {
        let meshes = [];
        let possible = [];
        this.updateBuilds();
        this.state.workerBuilds.forEach(item => {
            meshes.push(this.moveMesher(item));
            possible.push(item);
        });
        return [meshes, possible];
    }

    //If in placing phase:
    //Sets the next possible moves into state.allowedMeshes & state.possibleMoves.
    //Otherwise this.getNextMeshes() is called.
    placingPhaseMeshes() {
        //todo first part can be made more efficient (don't push into a) or change worker1-4 below
        //check if all the workers still haven't been placed.
        let a = [this.state.player1['workerList'][0]];
        a.push(this.state.player1['workerList'][1]);
        a.push(this.state.player2['workerList'][0]);
        a.push(this.state.player2['workerList'][1]);

        let placed = true;
        a.forEach(item => {
            if (!Ingame.validCoordinates(item)) {
                placed = false;
            }
        });
        //they have been placed
        if (placed) {
            this.setState({workersPlaced: true});
            this.getNextMeshes()
        } else {
            //placing-phase:
            this.setState({nextTurn: ['PLACE']});

            //figuring out click-able Meshes
            let worker1 = this.state.player1['workerList'][0];
            let worker2 = this.state.player1['workerList'][1];
            let worker3 = this.state.player2['workerList'][0];
            let worker4 = this.state.player2['workerList'][1];
            let meshes = [];
            let possible = [];
            this.state.field.forEach(item => {
                //if there is no worker on that tile.
                if ((worker1['x'] !== item['x'] || worker1['y'] !== item['y']) &&
                    (worker2['x'] !== item['x'] || worker2['y'] !== item['y']) &&
                    (worker3['x'] !== item['x'] || worker3['y'] !== item['y']) &&
                    (worker4['x'] !== item['x'] || worker4['y'] !== item['y'])) {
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
        let worker = Ingame.workerParser(workerMesh);
        let possible;
        if (worker[3] === this.state.player1['workerList'][0]['id']) {
            possible = this.state.worker1Moves;
        }
        else {
            possible = this.state.worker2Moves;
        }
        let allowed = [];
        possible.forEach(item => {
            allowed.push(this.moveMesher(item));
        });
        this.setState({possibleMoves: possible});
        this.setState({allowedMeshes: allowed, workerMovedById: worker[3], turnStarted: true});
    }

    onFieldClick(fieldMesh) {
        if(this.state.nextTurn.includes("PLACE")) {
            //delete this:
            let [x,y] = Ingame.buildingParser(fieldMesh);
            this.place(x,y);
        }
        else if(this.state.turnStarted === true) {
            let [x,y] = Ingame.buildingParser(fieldMesh);
            this.move(x,y);
        }
        else {
            let [x,y] = Ingame.buildingParser(fieldMesh);
            this.build(x,y, false); //todo add dome support
        }
    }

    //todo add a global cooldown so spamclicking doesn't work.
    onGeneralClick(fieldMesh) {
        if (fieldMesh.substr(5) === 'button') {
            this.onFieldClick(fieldMesh);
        }
        else {
            this.onWorkerClick(fieldMesh);
        }
    }

    //Function that gets the level of a building in the field (to render things on top of the building)
    GetLevelAtCord(x, y) {
        let buildings = this.state.field.map( building => { return new Building(building)});
        //todo pretty sure this for-loop can just solved using math (5*x + y -1)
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
                    let a = 'Your next possible moves are:';
                    this.state.nextTurn.forEach(item => {
                        a += ' or ' + item;
                    });
                    return a;
                }
            }
            else {
                return 'Please wait for your opponent.';
            }
        }
    }

    //displays a finish Turn button IF it is needed. (Only 1 god I think.)
    displayFinishTurn() {
        if (this.state.nextTurn.length > 1 && this.state.nextTurn.includes('FINISH')) {
            return(
                <Button
                    width="50%"
                    onClick={() => {
                        this.finishTurn();
                    }}
                >
                    Finish Turn
                </Button>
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
        clearInterval(this.interval);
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
                <Label>
                    {this.turnMessage()}
                </Label>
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
                            //todo changed it to this to work, maybe rework later.
                            {this.state.workersPlayer1.map(worker => {
                                if(Ingame.validCoordinates(worker)) {
                                    return (
                                        <ThreeWorker x={worker.x} y={worker.y} level={this.GetLevelAtCord(worker.x, worker.y)} color={"#a1dfe5"} id={worker.id}/>
                                    )
                                }
                            })}
                            {this.state.workersPlayer2.map(worker => {
                                if(Ingame.validCoordinates(worker)) {
                                    return (
                                        <ThreeWorker x={worker.x} y={worker.y} level={this.GetLevelAtCord(worker.x, worker.y)} color={"#ffb5a7"} id={worker.id}/>
                                    )
                                }
                            })}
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
                    {this.displayFinishTurn()}
                    {this.displayLeaveGame()}
                </ButtonContainer>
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