import React from "react";
import { BaseContainer } from "../../helpers/layout";
import { withRouter } from "react-router-dom";
import { Button } from "../../views/design/Button";
import { ButtonContainer } from "../../views/design/ButtonContainer"
import { Form } from "../../views/design/Form"
import { FormContainer } from "../../views/design/FormContainer"
import { SantoriniLogo } from "../../views/SantoriniLogo"
import {Title} from "../../views/design/Title";
import {Spinner} from "../../views/design/Spinner";
import {getDomain} from "../../helpers/getDomain";


class WaitingScreenOpponent extends React.Component {
    constructor() {
        super();
        this.state = {
            opponentName: null, //todo change from Token to actual Name
            gameType: null,
            gameId: null,
            gameStatus: "PENDING"
        };
        this.findGame();
    }

    acceptChallenge() {
        fetch(`${getDomain()}/games/${this.state.gameId}?opponentId=${localStorage.getItem('id')}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
        })
            .then(response => {
                if(response.ok) {
                    this.getGameStatus();
                }
                else {
                    throw response;
                }
            })
            .catch(err => {
                if (err.message.match(/Failed to fetch/)) {
                    alert("The server cannot be reached. Did you start it?");
                } else {
                    alert(`Something went wrong when accepting the challenge: ${err.status}`);
                }
            });
    }

    declineChallenge() {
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
                    this.getGameStatus();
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

    //fetch ALL games and find the first one where you've been challenged
    //on success: update the this.state.gameXX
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
                                    if (String(games[i]['challengedUserId']) === localStorage.getItem('id')) {
                                        if (games[i]['status'] === 'PENDING') {
                                            let game = games[i];
                                            this.setState({gameType: game.gameType, gameStatus: game.status,
                                                opponentName: game.ownerToken, gameId: game.id}); //todo change from token to name
                                            return;
                                        }
                                    }
                                }
                            }
                            // in case the game got instantly abandoned.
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

    getGameStatus() {
        //return; //todo: with return <WaitingScreen> checking at Lobby and here isn't necessary!
        fetch(`${getDomain()}/games/${this.state.gameId}`, {
            method: "GET",
        })
            .then(response => {
                if(response.ok) {
                    response.json()
                        .then(game => {
                            this.setState({gameStatus: game.status})
                        })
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

    componentDidMount() {
        this.interval = setInterval(() => this.getGameStatus(), 1000); //to trigger reloading
    }

    componentWillUnmount() { //to prevent errors when constantly reloading
        clearInterval(this.interval);
    }

    render() {
        if (this.state.gameStatus === 'RUNNING') {
            if (this.state.gameType === 'BASIC') {
                this.props.history.push('/game/ingame');
            } else {
                this.props.history.push('/game/godSelect');
            }
        }
        else if (this.state.gameStatus === 'DELETED') {
            alert('You or your opponent abandoned the game.'); //todo make this pretty
            this.props.history.push('/game');
        }

        return (
            <BaseContainer>
                <SantoriniLogo/>
                <FormContainer>
                    <Form>
                        <Title>You were challenged by: {this.state.opponentName}</Title>
                        for a {this.state.gameType} game!
                        <Spinner />
                        <ButtonContainer>
                            <Button background-color = "#76c56f" onClick={() => {this.acceptChallenge();}}>Accept</Button>
                        </ButtonContainer>
                        <ButtonContainer>
                            <Button background-color = "#cc8579" onClick={() => {this.declineChallenge();}}>Decline</Button>
                        </ButtonContainer>
                    </Form>
                </FormContainer>
            </BaseContainer>
        );
    }
}

/**
 * You can get access to the history object's properties via the withRouter.
 * withRouter will pass updated match, location, and history props to the wrapped component whenever it renders.
 */
export default withRouter(WaitingScreenOpponent);