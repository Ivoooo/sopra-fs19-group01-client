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
    constructor() {
        super();
        this.state = {
            //gods: this.getGods(), //todo...
            opponentName: null, //todo change from Token to actual Name
            gameId: 0,
            gameStatus: "RUNNING",
            gameType: 'GODPOWER',
            player1: {god: null}, //me
            player2: {god: null}, //opponent
            currentPlayer: 0,
        };
        this.findGame();
    }

    getGods() {
        return GodList.map((God) => (
            <ItemDiv>
                <GodCard
                    className={"testclass"}
                    god={God}
                    onGodClick={() => this.selectHero(God.name)} //todo why is this called when mounting?
                />
            </ItemDiv>
            ))
    }

    //converts the game JSON response of the API into the state.
    //note not the same as in Ingame. (most are a bit different to be honest)
    gameJSONtoState(game) {
        console.log(game);
        this.setState({gameId: game['id'], gameType: game['gameType'], gameStatus: game['status'],
            currentPlayer: game['currentPlayer']});
        if(game['players'][0]['id'] === localStorage.getItem('id')) {
            this.setState({player1: game['players'][0], player2: game['players'][1]});
        }
        else {
            this.setState({player1: game['players'][1], player2: game['players'][0]});
        }
    }

    //fetch ALL games and find the first one where you challenged someone (running or pending)
    //on success: update the this.state.gameId and the rest in gameJSONtoState
    //on failure: this.state.gameId = 0 and this.state.gameState = 'DELETED'
    findGame() {
        fetch(`${getDomain()}/games`, {
            method: "GET",
        })
            .then(response => {
                console.log(response);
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
                console.log(response);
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

    cancelChallenge() {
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
                console.log(response);
                if(response.ok) {
                    this.getGame();
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when cancelling the challenge: " + err.msg);
            });
    }

    //todo implement once backend support is there
    selectHero(god) {
        alert('selectHero was called.');
        return;
        fetch(`${getDomain()}/games/${this.state.gameId}/gods?playerId=${localStorage.getItem('id')}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                godName: god
            })
        })

            .then(response => {
                alert(response.status);
                if (response.ok) {
                    this.props.history.push("/game/inGame"); //change state?
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                alert(`Something went wrong when challenging the player: ${err.message}`);
            });
    }

    componentDidMount() {
        this.interval = setInterval(() => this.getGame(), 1000); //to trigger reloading
    }

    componentWillUnmount() { //to prevent errors when constantly reloading
        clearInterval(this.interval);
    }

    render() {
        if(this.state.gameStatus === 'DELETED' || this.state.gameStatus === 'FINISHED') {
            this.props.history.push('/game');
        }
        else if(this.state.gameType === 'BASICGOD' && this.state.gameStatus === 'RUNNING')  { //todo is this necessary?
            this.props.history.push('/game/inGame')
        }
        else if(this.state.player1.god !== null && this.state.player2.god !== null) {
            this.props.history.push('/game/inGame')
        }
        //the opponent is picking
        if(this.state.currentPlayer.toString() !== localStorage.getItem('id').toString()) { //todo both times toString needed?
            //opponent is picking
            //todo display what you've chosen if you have chosen anything.
            return (
                <BaseContainer>
                    <SantoriniLogo/>
                    <FormContainer>
                        <Form>
                            <Title>Waiting for {this.state.opponentName} to pick a GOD!</Title>
                            Please wait.
                            <Spinner />
                            <ButtonContainer>
                                <Button onClick={() => {this.cancelChallenge();}}>Leave Game</Button>
                            </ButtonContainer>
                        </Form>
                    </FormContainer>
                </BaseContainer>
            );
        }
        //it's your turn to pick
        //todo symbolize what the opponent picked (if he picked) and make it unable to be picked
        else {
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
                                        ref={(el) => (this.Carousel = el)}
                                    />
                                </SubDiv>
                                <ButtonNew onClick={() => this.Carousel._slideNext()}>R</ButtonNew>
                            </CarouselDiv>
                        </Form>
                    </FormContainer>
                    <ButtonContainer>
                        <Button
                            width="50%"
                            onClick={() => {
                                this.selectHero("APOLLO")
                            }}
                        >
                            Test if choosing a god works (APOLLO)
                        </Button>
                    </ButtonContainer>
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