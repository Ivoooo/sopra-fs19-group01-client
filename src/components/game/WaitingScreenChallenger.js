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

class WaitingScreenChallenger extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            opponentName: this.props.opponentName,
            gameType: this.props.gameType,
            gameId: this.props.gameId
        };
    }

    //cancels the Challenge.
    cancelChallenge() {
        fetch(`${getDomain()}/games/${this.state.gameId}`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                userToken: localStorage.getItem("token"),
                userId: localStorage.getItem('id')
            })
        })
            .then(response => {
                if(!response.ok) {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when cancelling the challenge.");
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