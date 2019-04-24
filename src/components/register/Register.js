import React from "react";
import { BaseContainer } from "../../helpers/layout";
import { getDomain } from "../../helpers/getDomain";
import User from "../shared/models/User";
import { withRouter } from "react-router-dom";
import { Button } from "../../views/design/Button";
import { ButtonContainer } from "../../views/design/ButtonContainer"
import { Form } from "../../views/design/Form"
import { FormContainer } from "../../views/design/FormContainer"
import { InputField } from "../../views/design/InputField"
import { SantoriniLogo } from "../../views/SantoriniLogo"
import { Label } from "../../views/design/Label"
import {Title} from "../../views/design/Title";


/**
 * Classes in React allow you to have an internal state within the class and to have the React life-cycle for your component.
 * You should have a class (instead of a functional component) when:
 * - You need an internal state that cannot be achieved via props from other parent components
 * - You fetch data from the server (e.g., in componentDidMount())
 * - You want to access the DOM via Refs
 * https://reactjs.org/docs/react-component.html
 * @Class
 */
class Register extends React.Component {
    /**
     * If you don’t initialize the state and you don’t bind methods, you don’t need to implement a constructor for your React component.
     * The constructor for a React component is called before it is mounted (rendered).
     * In this case the initial state is defined in the constructor. The state is a JS object containing two fields: name and username
     * These fields are then handled in the onChange() methods in the resp. InputFields
     */
    constructor() {
        super();
        this.state = {
            username: null,
            password: null
        };
    }
    /**
     * HTTP POST request is sent to the backend.
     * If the request is successful, a new user is returned to the front-end and its token is stored in the localStorage.
     */

    //returns True if the string only contains letters and numbers.
    static onlyLetters(str) {
        return str.match("^[A-z0-9]+$");
    }

    register() {
        if(this.state.username === null || this.state.password === null
            || !Register.onlyLetters(this.state.username) || !Register.onlyLetters(this.state.password)) {
            alert('You need to fill out both fields. Also you can only use letters & numbers.');
            return;
        }
        fetch(`${getDomain()}/users`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                username: this.state.username,
                password: this.state.password
            })
        })
            .then(response => {
                console.log(response);
                if (!response.ok) {
                    alert("This username is already taken!");
                    this.props.history.push(`/register`);
                }
                else {
                    console.log(response);
                response.json()
                    .then(returnedUser => {
                    const user = new User(returnedUser);
                    // store the token into the local storage
                    localStorage.setItem("token", user.token);
                    // store the id into the local storage
                            localStorage.setItem("id", user.id);
                    // user registration successfully worked --> navigate to the route /login in the GameRouter
                    this.props.history.push(`/game`);}
                    )}
            })
            .catch(err => {
                if (err.message.match("Failed to fetch")) {
                    alert("The server cannot be reached. Did you start it?");
                }
                else {
                    alert(`Something went wrong during the register: ${err.message}`);
                }
            });
    }

    goToLogin() {
        this.props.history.push('/login')
    }

    /**
     *  Every time the user enters something in the input field, the state gets updated.
     * @param key (the key of the state for identifying the field that needs to be updated)
     * @param value (the value that gets assigned to the identified state key)
     */
    handleInputChange(key, value) {
        // Example: if the key is username, this statement is the equivalent to the following one:
        // this.setState({'username': value});
        this.setState({ [key]: value });
    }

    handleKeyPress = (event) => {
        if(event.key === 'Enter'){
            console.log('Enter pressed here!');
            this.register()
        }
    };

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
                        <Title>Register</Title>
                        <Label>Username</Label>
                        <InputField
                            placeholder="Enter here.."
                            onChange={e => {
                                this.handleInputChange("username", e.target.value);
                            }}
                            onKeyPress={e => {
                                this.handleKeyPress(e);
                            }}
                        />
                        <Label>Password</Label>
                        <InputField
                            type = "password"
                            placeholder="Enter here.."
                            onChange={e => {
                                this.handleInputChange("password", e.target.value);
                            }}
                           onKeyPress={e => {
                               this.handleKeyPress(e);
                           }}
                        />
                        <ButtonContainer>
                            <Button
                                disabled={!this.state.username || !this.state.password}
                                width="50%"
                                onClick={() => {
                                    this.register();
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
                                Already registered?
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
export default withRouter(Register);