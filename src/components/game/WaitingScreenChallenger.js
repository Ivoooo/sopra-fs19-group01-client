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
import Profile from "./Game";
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
class WaitingScreenChallenger extends React.Component {
    constructor() {
        super();
        this.state = {
            gameId: null,
            opponent: null,
            challengeType: null,
        };
    }

    cancelChallenge() { //TODO Server request DELETE not supported? and is deleteGame() and stopGame() necessary?
        fetch(`${getDomain()}/${this.state.gameId}/challenge?gameId=${this.state.gameId}`, { //TODO gameId given twice
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                token: localStorage.getItem("token")
            })
        })
            .then(response => {
                if (response.status < 300) {
                    this.props.history.push('/game');
                }
                else if (response.status === 401){ //TODO change to 401 but is 404 for testing
                    //The game already got abandoned
                    this.props.history.push('/game')
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                err.json();
                alert("Something went wrong when cancelling the challenge: " + err.message);
            });
    }

    checkChallenges() { //TODO note had to change request body to request param
        fetch(`${getDomain()}/users/${localStorage.getItem("id")}/games?token=${localStorage.getItem("token")}`, {
            method: "GET",
        })
        .then(response => {
            if (response.status >= 400) {
                alert("The challenge got declined.");
                this.props.history.push('/game');
            }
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