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

//todo will be reworked / fixed in some way after backend getGames() has been fixed for the challenger
class WaitingScreenChallenger extends React.Component {
    constructor() {
        super();
        this.state = {
            gameId: null,
            opponentName: null,
            opponentToken: null,
            opponentId: null,
            challengeType: null,
        };
    }

    cancelChallenge() {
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
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when cancelling the challenge: " + err);
            });
    }

    checkChallenges() {
        //todo api needs to send infos if the game has been accepted or not
        fetch(`${getDomain()}/users/${localStorage.getItem("id")}/games?token=${localStorage.getItem("token")}`, {
            method: "GET",
        })
        .then(response => {
            if (!response.body) {
                alert("The challenge got declined.");
                this.props.history.push('/game');
            }
        })
            .catch(err => {
                alert("Something went wrong when seeing if you're still being challenged.")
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
        this.interval = setInterval(() => this.checkChallenges(), 1000); //to trigger reloading
    }

    componentWillUnmount() { //to prevent errors when constantly reloading
        clearInterval(this.interval);
    }

    render() {
        return (
            <BaseContainer>
                <SantoriniLogo/>
                <FormContainer>
                    <Form>
                        <Title>Waiting for {this.state.opponentName}!</Title>
                        You sent a {this.state.challengeType} challenge.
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