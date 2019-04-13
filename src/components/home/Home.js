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


const TitleNew = styled(Title)`
  text-transform: unset;
`;

/**
 * Classes in React allow you to have an internal state within the class and to have the React life-cycle for your component.
 * You should have a class (instead of a functional component) when:
 * - You need an internal state that cannot be achieved via props from other parent components
 * - You fetch data from the server (e.g., in componentDidMount())
 * - You want to access the DOM via Refs
 * https://reactjs.org/docs/react-component.html
 * @Class
 */
class Home extends React.Component {
    /**
     * If you don’t initialize the state and you don’t bind methods, you don’t need to implement a constructor for your React component.
     * The constructor for a React component is called before it is mounted (rendered).
     * In this case the initial state is defined in the constructor. The state is a JS object containing two fields: name and username
     * These fields are then handled in the onChange() methods in the resp. InputFields
     */

    goToLogin() {
        this.props.history.push('/login')
    }

    goToRegister() {
        this.props.history.push('register')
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
                        <TitleNew>Χαῖρε!</TitleNew>
                        <ButtonContainer>
                                <Button
                                    width="50%"
                                    onClick={() => {
                                        this.goToRegister();
                                    }}
                                >
                                    Register
                                </Button>
                        </ButtonContainer>
                            <ButtonContainer>
                                <Button
                                    width="50%"
                                    onClick={() => {
                                        this.goToLogin();
                                    }}
                                >
                                    Login
                                </Button>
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
export default withRouter(Home);