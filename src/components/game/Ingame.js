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
import {getDomain} from "../../helpers/getDomain";


const TitleNew = styled(Title)`
  text-transform: unset;
`;

class Ingame extends React.Component {
    constructor() {
        super();
        this.state ={
            gameId: null,
            opponentId: null,
            opponentName: null,
            opponentToken: null,
            board: null
        }
    }

    logout(id) {
        fetch(`${getDomain()}/login/${id}`, {
            method: "POST"
        }).catch(err => {
            console.log(err);
            alert("Something went wrong logging out: " + err);
        });
        localStorage.clear();
        this.props.history.push("/login");
    }

    componentDidMount() {}

    render() {
        return (
            <BaseContainer>
                <SantoriniLogo/>
                <FormContainer>
                    <Form>
                        <TitleNew>You're in the game</TitleNew>
                        <ButtonContainer>
                            <Button
                                width="50%"
                                onClick={() => {
                                    this.logout();
                                }}
                            >
                                Logout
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
export default withRouter(Ingame);