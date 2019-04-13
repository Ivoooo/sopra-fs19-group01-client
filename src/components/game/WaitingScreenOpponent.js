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

    acceptChallenge() {
        /**implement the function to accept the challenge*/
    }

    cancelChallenge() {
        /**Write the request to cancel the challenge*/
        this.props.history.push('/game')
    }

    /**
     * componentDidMount() is invoked immediately after a component is mounted (inserted into the tree).
     * Initialization that requires DOM nodes should go here.
     * If you need to load data from a remote endpoint, this is a good place to instantiate the network request.
     * You may call setState() immediately in componentDidMount().
     * It will trigger an extra rendering, but it will happen before the browser updates the screen.
     */
    componentDidMount() {}

    render() {
        return (
            <BaseContainer>
                <SantoriniLogo/>
                <FormContainer>
                    <Form>
                        /**Implement the name of the user that challenged you!*/
                        <Title>You were challenged by: </Title>
                        /**Implement a text that states what kind of challenge it is!*/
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