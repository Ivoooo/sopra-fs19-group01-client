import React from "react";
import { BaseContainer } from "../../helpers/layout";
import { withRouter } from "react-router-dom";
import { Button } from "../../views/design/Button";
import { ButtonContainer } from "../../views/design/ButtonContainer"
import { Form } from "../../views/design/Form"
import { FormContainer } from "../../views/design/FormContainer"
import { Title } from "../../views/design/Title"
import { SantoriniLogo } from "../../views/SantoriniLogo"
import styled from "styled-components";
import {getDomain} from "../../helpers/getDomain";
import AliceCarousel from 'react-alice-carousel';
import "react-alice-carousel/lib/alice-carousel.css";
import { GodCard } from "../../views/design/GodCard";
import GodList from "../shared/models/GodList.js"
import {Spinner} from "../../views/design/Spinner";


const TitleNew = styled(Title)`
  text-transform: unset;
`;

const ButtonNew = styled(Button)`
  min-width: unset;
  width: 35px;
  height: 35px;
  margin-left: 5px;
  margin-right: 5px;
`;

const CarouselDiv = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: center;
  vertical-align: middle;
  align-items: center;
`;

const SubDiv = styled.div`
  padding-top: 10px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  width: 80%
`;

const ItemDiv = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: center;
  width: 100%
`;

class GodSelect extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            currentIndex: 0,
            firstGod: null,
            firstTime: true,

            //game Stats
            gameId: 0,
            currentPlayer: 0,
            gods: [],
            player1: null,
            player2: null,
            gameStatus: 'RUNNING',
        };

        this.findGame();
    }

    // ---------------------- UPDATE GAME FUNCTIONS ----------------------
    //converts the game JSON response of the API into the state.
    gameJSONtoState(game) {
        console.log(game);
        //if it's not your turn fully update (or if it's the first time)
        if((this.state.currentPlayer.toString() === localStorage.getItem('id') && this.state.gods.length !== 0)
            || ((this.state.currentPlayer.toString() !== localStorage.getItem('id') && this.state.gods.length === 0)
            || this.state.firstTime)) {
                this.setState({gameStatus: game['status'], currentPlayer: game['currentPlayer'], gods: game['gods'],
                    firstTime: false});
                if(game['players'][0]['id'].toString() === localStorage.getItem('id')) {
                    this.setState({player1: game['players'][0], player2: game['players'][1]});
                }
                else {
                    this.setState({player1: game['players'][1], player2: game['players'][0]});
                }
        }
        //if it's your turn only update when necessary (to not make the carousel 'lag')
        else if(this.state.gameStatus !== game['status']) {
            this.setState({gameStatus: game['status']})
        }
        else {
            if(this.state.gods.length !== game['gods'].length) {
                this.setState({gods: game['gods']})
            }
            if(game['players'][0]['god'] !== null || game['players'][1]['god'] !== null) {
                if(game['players'][0]['id'].toString() === localStorage.getItem('id')) {
                    this.setState({player1: game['players'][0], player2: game['players'][1]});
                }
                else {
                    this.setState({player1: game['players'][1], player2: game['players'][0]});
                }
            }
        }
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
                alert("Something went wrong when getting the game.");
            })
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
                                this.setState({gameStatus: 'DELETED', gameId: 0});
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


    //---------------- GOD RELATED FUNCTIONS ---------------------------
    //gives the god cards.
    getGods() {
        if (this.state.gods.length === 0) {
            return GodList.map((God) => (
                <ItemDiv>
                    <GodCard
                        className={God.name}
                        god={God}
                        onGodClick={() => this.onGodClick(God.name)}
                        selected={this.state.firstGod !== God.name}
                    />
                </ItemDiv>
            ))
        }
        else {
            let GodListShort = [];
            for (let i = 0, l = GodList.length; i < l; i++) {
                let God = GodList[i];
                if (this.state.gods.includes(God.name)) {
                    GodListShort.push(God)
                }
            }
            return GodListShort.map((God) => (
                <ItemDiv>
                    <GodCard
                        className={God.name}
                        god={God}
                        onGodClick={() => this.onGodClick(God.name)}
                        selected={this.state.firstGod !== God.name}
                    />
                </ItemDiv>
            ))
        }
    }

    //if you click on a god card
    onGodClick(name) {
        if (this.state.gods.length !== 0) {
            this.selectHero(name);
        }
        else if(this.state.firstGod == null) {
            this.setState({firstGod: name});
        }
        else if(this.state.firstGod ) {
            if (this.state.firstGod !== name) {
                this.selectHeroes(name);
            }
            else {
                this.setState({firstGod: null});
            }
        }
    }

    //selects the two heroes from the 10 original
    selectHeroes(god) {
        fetch(`${getDomain()}/games/${this.state.gameId}/gods`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                godNames: [this.state.firstGod, god],
                playerId: localStorage.getItem('id'),
                token: localStorage.getItem('token')
            })
        })
            .then(response => {
                if (!response.ok) {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert(`Something went wrong when choosing the gods.`);
            });
    }

    //selects the hero you want to play from the 2 given by the opponent.
    selectHero(god) {
        fetch(`${getDomain()}/games/${this.state.gameId}/gods`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                godName: god,
                playerId: localStorage.getItem('id'),
                token: localStorage.getItem('token')
            })
        })

            .then(response => {
                if (!response.ok) {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert(`Something went wrong when choosing a god.`);
            });
    }

    //checks if both players have selected a god.
    checkGodSelect() {
        if(this.state.player1 != null && this.state.player2 != null && this.state.currentPlayer != null) { //once they mounted.
            if(this.state.player1['god'] !== null && this.state.player2['god'] !== null) {
                this.props.history.push('/game/ingame');
            }
        }
    }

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
                    console.log("Something went wrong when deleting the PlayerId (leaving the game).");
                });
        }
    }

    // ------------------------ CONSTANT UPDATE FUNCTIONS ------------------------

    componentDidMount() {
        if (this.firstTime) {
            this.getGame();
        }
        if (this.state.gameStatus === 'RUNNING') {
            this.interval = setInterval(() => this.getGame() , 1000); //to trigger reloading
        }
    }

    componentWillUnmount() { //to prevent errors when constantly reloading
        clearInterval(this.interval);
    }

    render() {
        if (this.state.gameStatus === 'DELETED') {
            this.leaveGame();
            this.props.history.push('/game');
        }
        else if(this.state.gameStatus !== 'RUNNING') {
            this.props.history.push('/game');
        }

        //redirects if the gods have been selected.
        this.checkGodSelect();

        if((this.state.currentPlayer.toString() === localStorage.getItem('id') && this.state.gods.length === 0)
            || (this.state.currentPlayer.toString() !== localStorage.getItem('id') && this.state.gods.length !== 0)) {
            //Your time to pick
            return (
                <BaseContainer>
                    <SantoriniLogo/>
                    <FormContainer>
                        <Form>
                            <TitleNew>Select your god!</TitleNew>
                            <CarouselDiv>
                                <ButtonNew onClick={() => this.Carousel._slidePrev()}>L</ButtonNew>
                                <SubDiv>
                                    <AliceCarousel
                                        swipeDisabled
                                        items={this.getGods()}
                                        buttonsDisabled={true}
                                        stagePadding={{
                                            paddingLeft: 10,
                                            paddingRight: 10,
                                        }}
                                        onSlideChanged={(e) => { this.setState({ currentIndex: e.item })}}
                                        startIndex={this.state.currentIndex}
                                        ref={(el) => (this.Carousel = el)}
                                    />
                                </SubDiv>
                                <ButtonNew onClick={() => this.Carousel._slideNext()}>R</ButtonNew>
                            </CarouselDiv>
                        </Form>
                    </FormContainer>
                </BaseContainer>
            );
        }
        else {
            //opponent is picking
            return (
                <BaseContainer>
                    <SantoriniLogo/>
                    <FormContainer>
                        <Form>
                            <Title>Waiting for your opponent to pick a GOD!</Title>
                            Please wait.
                            <Spinner />
                            <ButtonContainer>
                                <Button onClick={() => {this.leaveGame();}}>Leave Game</Button>
                            </ButtonContainer>
                        </Form>
                    </FormContainer>
                </BaseContainer>
            );
        }
    }
}

/**
 * You can get access to the history object's properties via the withRouter.
 * withRouter will pass updated match, location, and history props to the wrapped component whenever it renders.
 */
export default withRouter(GodSelect);