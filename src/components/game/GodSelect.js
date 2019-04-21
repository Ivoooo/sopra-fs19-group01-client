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

class GodSelect extends React.Component {
    constructor() {
        super();
        this.state = {
            gameId: null,
            opponentGod: null,
            currentGod: null
        };
    }

    //todo wait for backend to implement needed function
    getGameStatus() {
        this.setState({gameId:1})
    }

    //todo needs to be tested once backend is definitely implemented
    selectHero(Hero) {
        fetch(`${getDomain()}/games/${this.state.gameId}/god`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                userToken: localStorage.getItem("token"),
                god: Hero
            })
        })

            .then(response => {
                if (response.ok) {
                    this.state.history.push('/ingame') //todo change this once we decided what to do
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                if (err.message.match(/Failed to fetch/)) {
                    alert("The server cannot be reached. Did you start it?");
                } else {
                    alert(`Something went wrong when challenging the player: ${err.message}`);
                }
            });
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
                        <TitleNew>Here you will be able to select a god.</TitleNew>
                        <ButtonContainer>
                            <Button
                                width="50%"
                                onClick={() => {
                                    this.logout();
                                }}
                            >
                                Select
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
export default withRouter(GodSelect);