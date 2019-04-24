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


/**
 * Classes in React allow you to have an internal state within the class and to have the React life-cycle for your component.
 * You should have a class (instead of a functional component) when:
 * - You need an internal state that cannot be achieved via props from other parent components
 * - You fetch data from the server (e.g., in componentDidMount())
 * - You want to access the DOM via Refs
 * https://reactjs.org/docs/react-component.html
 * @Class
 */

//todo all these requests need to be reworked
class WaitingScreenChallenger extends React.Component {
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

    //todo check if this is even still possible. Maybe with a workaround?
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

    //fetch ALL games and find the first one where you challenged someone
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
                                    if (String(games[i]['ownerToken']) === localStorage.getItem('token')) {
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

    /**
     * componentDidMount() is invoked immediately after a component is mounted (inserted into the tree).
     * Initialization that requires DOM nodes should go here.
     * If you need to load data from a remote endpoint, this is a good place to instantiate the network request.
     * You may call setState() immediately in componentDidMount().
     * It will trigger an extra rendering, but it will happen before the browser updates the screen.
     */
    componentDidMount() {
        this.interval = setInterval(() => this.getGameStatus(), 1000); //to trigger reloading
    }

    componentWillUnmount() { //to prevent errors when constantly reloading
        clearInterval(this.interval);
    }

    render() {
        if(this.state.gameStatus === 'RUNNING') {
            if(this.state.gameType === 'GODPOWER') {
                this.props.history.push('/game/godSelect');
            }
            else {
                this.props.history.push('/game/ingame');
            }
        }
        else if(this.state.gameStatus === 'DELETED') {
            this.props.history.push('/game');
        }

        return (
            <BaseContainer>
                <SantoriniLogo/>
                <FormContainer>
                    <Form>
                        <Title>Waiting for {this.state.opponentName}!</Title>
                        You sent a {this.state.gameType} challenge.
                        <Spinner />
                        <ButtonContainer>
                            <Button onClick={() => {this.cancelChallenge();}}>Cancel</Button>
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
export default withRouter(WaitingScreenChallenger);