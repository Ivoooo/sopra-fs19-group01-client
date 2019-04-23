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

const ButtonNew = styled(Button)`
  min-width: unset;
  width: 35px;
  height: 35px;
  margin-left: 5px;
  margin-right: 5px;
`;

const CarouselDiv = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: center;
  vertical-align: middle;
  align-items: center;
`;

const SubDiv = styled.div`
  padding-top: 10px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  width: 80%
`;
const ItemDiv = styled.div`
  display: flex;
  flex-direction: row;
  justify-content: center;
  width: 100%
`;

//todo requests need to be reworked
class GodSelect extends React.Component {
    constructor() {
        super();
        this.state = {
            gameId: 22,
            opponentGod: null,
            gods: this.getGods(),
        };
    }

    getGods() {
        return GodList.map((God) => (
            <ItemDiv>
                <GodCard
                    god={God}
                    //TODO remove this comment as soon as getGods works: onClick={this.selectHero(God.name)}
                />
            </ItemDiv>
            ))
    }



    //todo wait for backend to implement needed function
    getGameStatus() {
        this.setState({gameId:1})
    }

    //todo this.state.gameId isn't updated (yet), works otherwise (getGameStatus is needed for that)
    selectHero(God) {
        fetch(`${getDomain()}/games/${this.state.gameId}/gods?playerId=${localStorage.getItem('id')}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                userToken: localStorage.getItem("token"),
                god: God.name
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

    componentDidMount() {}

    render() {
        return (
            <BaseContainer>
                <SantoriniLogo/>
                <FormContainer>
                    <Form>
                        <TitleNew>Select your god!</TitleNew>
                        <CarouselDiv>
                            <ButtonNew onClick={() => this.Carousel._slidePrev()}>L</ButtonNew>
                            <SubDiv>
                                <AliceCarousel
                                    swipeDisabled
                                    items={this.state.gods}
                                    buttonsDisabled={true}
                                    stagePadding={{
                                        paddingLeft: 10,
                                        paddingRight: 10,
                                    }}
                                    ref={(el) => (this.Carousel = el)}
                                />
                            </SubDiv>
                            <ButtonNew onClick={() => this.Carousel._slideNext()}>R</ButtonNew>
                        </CarouselDiv>
                    </Form>
                </FormContainer>
                <ButtonContainer>
                    <Button
                        width="50%"
                        onClick={() => {
                            this.selectHero("APOLLO")
                        }}
                    >
                        Test if choosing a god works (APOLLO)
                    </Button>
                </ButtonContainer>
            </BaseContainer>
        );
    }
}

/**
 * You can get access to the history object's properties via the withRouter.
 * withRouter will pass updated match, location, and history props to the wrapped component whenever it renders.
 */
export default withRouter(GodSelect);