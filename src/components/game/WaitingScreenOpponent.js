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
import WaitingScreenChallenger from "./Game";



/**
 * Classes in React allow you to have an internal state within the class and to have the React life-cycle for your component.
 * You should have a class (instead of a functional component) when:
 * - You need an internal state that cannot be achieved via props from other parent components
 * - You fetch data from the server (e.g., in componentDidMount())
 * - You want to access the DOM via Refs
 * https://reactjs.org/docs/react-component.html
 * @Class
 */
class WaitingScreenOpponent extends React.Component {
    constructor() {
        super();
        this.state = {
            opponentName: 0, //name
            opponentId: 0, //TODO find a way to get opponent ID
            opponentToken: "",
            gameType: 0,
            gameId: 0,
            gameStatus: "PENDING"
        };
        this.checkChallenges()
    }

    acceptChallenge() {
        let userId = localStorage.getItem("id"); //the one who got challenged aka the logged in user
        let opponentId = this.state.opponentId; //the one who challenges
        fetch(`${getDomain()}/games/${this.state.gameId}/challenge/${opponentId}/${userId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                opponentToken: localStorage.getItem("token"), //the user who got challenged
                ownerToken: this.state.opponentToken //the one who made the lobby => challenged
            })
        })
            .then(response => response.json())
            /*
            .then( game => {
                console.log(game);
                console.log(game.toString())
                console.log(game.id)
            })*/

            .then(response => {
                if (response.status < 300) {
                    alert("let's go");
                    this.checkChallenges() //to confirm it's running
                }
                else {
                    throw response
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
        let userId = localStorage.getItem("id"); //the one who got challenged aka the logged in user
        let opponentId = this.state.opponentId; //the one who challenges
        fetch(`${getDomain()}/games/${this.state.gameId}/challenge/${opponentId}/${userId}`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                ownerToken: this.state.opponentToken
            })
        })
        .then(response => {
            if (response.status < 300) {
                this.props.history.push('/game');
            }
            else if (response.status === 404){
                //The game already got abandoned
                this.props.history.push('/game')
            }
            else {
                throw response;

                //todo delete this after api has been fixed (not responding 500)
                alert("You abandoned the challenge.");
                this.props.history.push('/game');
                this.setState({opponentName: null, gameId: null, gameType: null});
            }
        })
        .catch(err => {
            console.log(err);
            alert("Something went wrong when cancelling the challenge: " + err);
        });
    }

    checkChallenges() { //TODO note had to change request body to request param
        fetch(`${getDomain()}/users/${localStorage.getItem("id")}/games?token=${localStorage.getItem("token")}`, {
            method: "GET",
            /*headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                token: localStorage.getItem("token"),
            })*/
        })
        /*
        .then( game => {
            console.log(game);
            console.log(game.toString())
            console.log(game.id)
        })*/

            .then(response => {
                if (response.status < 300) {
                    if(response.body) {
                        response.json()
                            .then(body => {
                                    if (body !== null) {
                                        this.setState({gameType: body.gameType, gameId: body.id,
                                        opponentToken: body.ownerToken, gameStatus: body.status});

                                        //TODO remove workaround and implement Name in Get games API
                                        //Workaround: get the name via GET method since only ID and Token is provided in API
                                        fetch(`${getDomain()}/users/token/${this.state.opponentToken}`, {
                                            method: "GET",
                                        })
                                            .then(res => {
                                                if(res.status < 300) {
                                                    res.json()
                                                        .then(bdy => {
                                                            this.setState({opponentName: bdy.username,
                                                            opponentId: bdy.id});
                                                        })
                                                }
                                                else {
                                                    alert("something went wrong with get/users/id (to get the name)")
                                                }
                                            })
                                            .catch(err => {
                                                alert(err.msg);
                                        });
                                    }
                                    else {
                                        //todo clean this up once 500 isn't the returned https status
                                        alert("You abandoned the challenge.");
                                        this.props.history.push('/game');
                                        this.setState({opponentName: null, gameId: null, gameType: null});
                                    }
                                }
                            );
                    }
                    else {
                        this.setState({opponentName: null, gameId: null, gameType: null});
                    }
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

    /**
     * componentDidMount() is invoked immediately after a component is mounted (inserted into the tree).
     * Initialization that requires DOM nodes should go here.
     * If you need to load data from a remote endpoint, this is a good place to instantiate the network request.
     * You may call setState() immediately in componentDidMount().
     * It will trigger an extra rendering, but it will happen before the browser updates the screen.
     */

    componentDidMount() {
        this.interval = setInterval(() => this.checkChallenges(), 1000); //to trigger reloading
    }

    componentWillUnmount() { //to prevent errors when constantly reloading
        clearInterval(this.interval);
    }

    render() {
        if (this.state.opponentName === null) {
            alert("The challenge has been abandoned.");
            this.props.history.push('/game');
        }

        if (this.state.gameStatus === 'RUNNING') {
            this.props.history.push('/home'); //TODO CHANGE THIS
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