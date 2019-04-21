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
import AliceCarousel from 'react-alice-carousel';
import "react-alice-carousel/lib/alice-carousel.css";
import { GodCard } from "../../views/design/GodCard";
import GodList from "../shared/models/GodList.js"


const TitleNew = styled(Title)`
  text-transform: unset;
`;

class GodSelect extends React.Component {
    constructor() {
        super();
        this.state = {
            gameId: 22,
            opponentGod: null,
            currentGod: null,
            gods: GodList.map((god) => (<GodCard god={god}/>))
        };
    }

    //todo wait for backend to implement needed function
    getGameStatus() {
        this.setState({gameId:1})
    }

    //todo this.state.gameId isn't updated (yet), works otherwise (getGameStatus is needed for that)
    selectHero(Hero) {
        fetch(`${getDomain()}/games/${this.state.gameId}/gods?playerId=${localStorage.getItem('id')}`, {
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
                alert(response.status);
                if (response.ok) {
                    this.props.history.push("/game/ingame"); //todo change this once we decided what to do
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                alert(`Something went wrong when challenging the player: ${err.message}`);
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
                        <TitleNew>Select your god.</TitleNew>
                        <AliceCarousel
                            swipeDisabled
                            items={this.state.gods}
                            responsive={{
                                0: { items: 1 },
                                1024: { items: 3 }}}
                        />
                        <ButtonContainer>
                            <Button
                                width="50%"
                                onClick={() => {
                                    this.selectHero("APOLLO")
                                }}
                            >
                                Test if choosing a god works (APOLLO)
                            </Button>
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
export default withRouter(GodSelect);