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
    constructor(props) {
        super(props);
        this.state = {
            opponentName: this.props.opponentName,
            gameType: this.props.gameType,
            gameId: this.props.gameId
        };
    }

    acceptChallenge() {
        fetch(`${getDomain()}/games/${this.state.gameId}?opponentId=${localStorage.getItem('id')}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
        })
            .then(response => {
                if(!response.ok) {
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
                if(!response.ok) {
                    throw response;
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when cancelling the challenge: " + err.msg);
            });
    }

    componentDidMount() {
    }

    render() {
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