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
            player1: {god: 'a'}, //always me
            player2: {god: 'a'}, //always the opponent
            currentPlayer: 0,
            actionHistory: null,
            fieldId: null,
            possibleMoves: [], //Should always (no matter the type of move) contain the coordinates of all the fields that are clickable
            field: [],
            godSelected: false,
            nextTurn: ['BUILD'],
            workersPlaced: false, //amount of workers that have been placed.

            //temporary information for graphical stuff
            worker1Moves: [], //give as coordinates into possible moves todo
            worker2Moves: [],
            worker1Builds: [],
            worker2Builds: [],
            workerMovedById: null, //the worker that was moved and now needs to build.
            turnStarted: false, //turns to yes when a worker is selected. (So that the fields are clickable and not the worker


            //Graphical stuff (meshes)
            workers: [], //todo temporary (or not so..)
            showCircle: false,
            allowedMeshes: [ //List with the Meshes that are reactive to a click by the user
                '3/3l2id5',
                '4/3l3button'
            ],
            currentMesh: null,
            hover: null, //todo only make it hover-able is the worker is able to move.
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
        this.setState({gameId: game['id'], gameType: game['gameType'], gameStatus: game['status'],
            currentPlayer: game['currentPlayer'], actionHistory: game['actionHistory'], fieldId: game['field']['ide'],
            field: game['field']['field'], nextTurn: game['legalActions']});
        if(game['players'][0]['id'].toString() === localStorage.getItem('id')) {
            this.setState({player1: game['players'][0], player2: game['players'][1]});
        }
        else {
            this.setState({player1: game['players'][1], player2: game['players'][0]});
        }

        //todo delete this later - temporary fix for worker display (ThreeWorker)
        let a = [this.state.player1['workerList'][0]];
        a.push(this.state.player1['workerList'][1]);
        a.push(this.state.player2['workerList'][0]);
        a.push(this.state.player2['workerList'][1]);
        this.setState({workers: a});

        this.getNextMove();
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
                                            this.gameJSONtoState(games[i]); //todo does this work without .json()?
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

    //returns true if the coordinates of the worker are in range
    static validCoordinates(worker) {
        return 0 <= worker['x'] && worker['x'] < 5 && 0 <= worker['y'] && worker['y'] < 5;
    }

    //TODO check if this works once backend is implemented.
    //Sets the next possible moves into state.allowedMeshes
    getNextMove() {
        if (this.state.currentPlayer.toString() === localStorage.getItem('id').toString()) { //todo check if both times .toString is necessary.

            if (this.state.workersPlaced) {
                if (!this.state.turnStarted) {
                    //this.setState({allowedMeshes: []});
                    let meshes = [];
                    let possible = [];
                    if (this.state.nextTurn.includes('MOVE')) {
                        this.updateWorker1Moves();
                        this.updateWorker2Moves();
                        if (this.state.worker1Moves !== []) { //todo
                            meshes.push(this.workerMesher(this.state.player1['workerList'][0]));
                            possible.push(this.state.player1['workerList'][0]);
                        }
                        if (this.state.worker1Moves !== []) { //todo
                            meshes.push(this.workerMesher(this.state.player1['workerList'][1]));
                            possible.push(this.state.player1['workerList'][1]);
                        }
                    }

                    if (this.state.nextTurn.includes('BUILD')) {
                        let builds = this.getBuilds(this.state.workerMovedById); //todo there a god that can move before building?
                        builds.forEach(item => {
                            meshes.push(Ingame.buildingMesher(item));
                            possible.push(item);
                        });
                    }
                    this.setState({possibleMoves: possible});
                    this.setState({allowedMeshes: meshes});
                }
            } else {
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
                    this.getNextMove()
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
        } else {
            this.setState({allowedMeshes: [], possibleMoves: []})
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
                    response.json()
                        .then(game =>  {
                            //this.setState({turnStarted: false});
                            //this.gameJSONtoState(game);
                            this.finishTurn();
                        })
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
/*
    //todo once backend is there
    //places a worker
    //move a worker
    place(x, y) {
        let old_x, old_y;
        if(this.state.player1['workerList'][0]['id'] === this.state.workerMovedById) {
            old_x = this.state.player1['workerList'][0]['x'];
            old_y = this.state.player1['workerList'][0]['y'];
        }
        else {
            old_x = this.state.player1['workerList'][1]['x'];
            old_y = this.state.player1['workerList'][1]['y'];
        }

        fetch(`${getDomain()}/games/${this.state.gameId}/workers?playerId=${localStorage.getItem('id')}&x=${x}&y=${y}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: 7, //change this (4,5,7,8)
                x: 1,
                y: 1,
            })
        })
            .then(response => {
                if(response.ok) {
                    response.json()
                        .then(game =>  {
                            this.setState({turnStarted: false});
                            this.gameJSONtoState(game)
                        })
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when moving: " + err.msg);
            })
    }*/

    //move a worker
    move(x, y) {
        let old_x, old_y;
        if(this.state.player1['workerList'][0]['id'] === this.state.workerMovedById) {
            old_x = this.state.player1['workerList'][0]['x'];
            old_y = this.state.player1['workerList'][0]['y'];
        }
        else {
            old_x = this.state.player1['workerList'][1]['x'];
            old_y = this.state.player1['workerList'][1]['y'];
        }

        fetch(`${getDomain()}/games/${this.state.gameId}/workers?playerId=${localStorage.getItem('id')}&x=${x}&y=${y}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                id: this.state.workerMovedById,
                x: old_x,
                y: old_y,
            })
        })
            .then(response => {
                if(response.ok) {
                    response.json()
                        .then(game =>  {
                            this.setState({turnStarted: false});
                            response.json()
                                .then(game => this.gameJSONtoState(game))
                        })
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when moving: " + err.msg);
            })
    }

    //gets the builds for the moved worker
    //todo I think this worked but I'm not sure anymore
    getBuilds(workerId) {
        return; //todo;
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
                alert("Something went wrong when getting the builds: " + err.msg);
            })
    }

    //build a building.
    //todo I think this worked but I'm not sure anymore
    build(x, y) {
        fetch(`${getDomain()}/games/${this.state.gameId}/buildings?playerId=${localStorage.getItem('id')}&x=${x}&y=${y}`, {
            method: "PUT",
        })
            .then(response => {
                if(response.ok) {
                    //response.json()
                    //                         .then(game => this.gameJSONtoState(game))
                    return response.json() //todo change this to update the game (ivo)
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
                            this.setState({turnStarted: false});
                            response.json()
                                .then(game => this.gameJSONtoState(game))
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

    //TODO delete this once game is properly implemented
    logout() {
        localStorage.clear();
        this.props.history.push("/login");
    }

    //TODO Write function that defines which meshes can be clicked -> Maybe we need a function that creates mesh names from different object infos
    updateAllowedMeshes() {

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
        if(this.state.nextTurn.includes("PLACE") || this.state.nextTurn === []) { //todo delete === []?
            //delete this:
            let [x,y] = Ingame.buildingParser(fieldMesh);
            this.place(x,y);
        }
        else if(this.state.turnStarted === true) {
            let [x,y] = Ingame.buildingParser(fieldMesh);
            this.move(x,y);
        }
        else {
            this.build(fieldMesh);
        }
    }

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


    /*    ---------- -------------------------------------------
    ---------------------------  MOUNT & RENDER  -------------------------------+
          ------------------------------------------------------*/
    componentDidMount() {
        this.interval = setInterval(() => this.getGame() , 1000); //to trigger reloading
    }

    componentWillUnmount() { //to prevent errors when constantly reloading
        clearInterval(this.interval);
    }

    render() {
        //TODO redirect to other places (ivo)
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
                            //todo changed it to this to work, maybe rework later. Enemy color was color={"#ffb5a7"}
                            {this.state.workers.map(worker => {
                                return (
                                    <ThreeWorker x={worker.x} y={worker.y} level={this.GetLevelAtCord(worker.x, worker.y)} color={"#a1dfe5"} id={worker.id}/>
                                )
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