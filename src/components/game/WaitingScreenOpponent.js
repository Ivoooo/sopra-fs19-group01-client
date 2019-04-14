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
            opponent: 1,
            gameType: 2
        };
    }

    acceptChallenge() {
        //TODO FIX BODY AND MAYBE DOMAIN AS WELL
        fetch(`${getDomain()}/${localStorage.getItem('userId')}/challenge`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                userId: localStorage.getItem("id"),
                ownerToken: localStorage.getItem("token"),
                opponentToken: 1, //TODO fix opponent stuff once other requests work
                opponentId: 1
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
                    this.props.history.push('/home') //TODO change location
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                if (err.message.match(/Failed to fetch/)) {
                    alert("The server cannot be reached. Did you start it?");
                } else {
                    alert(`Something went wrong when accepting the challenge: ${err.message}`);
                }
            });
    }

    cancelChallenge() {
        //TODO FIX BODY AND MAYBE DOMAIN
        fetch(`${getDomain()}/users/${localStorage.getItem('id')}/games`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                userId: localStorage.getItem("id"),
                token: localStorage.getItem("token")
            })
        })
        .then(response => {
            if (response.status < 300) {
                this.props.history.push('/game');
            }
            else {
                throw response
            }
        })
        .catch(err => {
            console.log(err);
            alert("Something went wrong when cancelling the challenge: " + err);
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
        //TODO FIX BODY AND MAYBE URL
        fetch(`${getDomain()}/users/${localStorage.getItem("id")}/games`, {
            method: "GET",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                userId: localStorage.getItem("id"),
                token: localStorage.getItem("token"),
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
                    this.setState({opponent: 1, gameType: 2}) //TODO ADD SUPPORT FOR THIS ONCE API WORKS
                }

                else {
                    this.setState({opponent: null, gameType: null})
                }
            });

        this.interval = setInterval(() => this.CheckChallenges(), 1000); //to trigger reloading
    }

    componentWillUnmount() { //to prevent errors when constantly reloading
        clearInterval(this.interval);
    }

    render() {
        if (this.state.opponent === null) {
            alert("The challenge has been abandoned.");
            this.props.history.push('/game');
        }

        return (
            <BaseContainer>
                <SantoriniLogo/>
                <FormContainer>
                    <Form>
                        <Title>You were challenged by: {this.state.opponent}</Title>
                        for a {this.state.gameType} game!
                        <Spinner />
                        <ButtonContainer>
                            <Button color = "#76c56f" onClick={() => {this.acceptChallenge();}}>Accept</Button>
                        </ButtonContainer>
                        <ButtonContainer>
                            <Button color = "#cc8579" onClick={() => {this.cancelChallenge();}}>Decline</Button>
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