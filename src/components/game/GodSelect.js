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
import {Spinner} from "../../views/design/Spinner";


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

class GodSelect extends React.Component {
    constructor(props) {
        super(props);
        this.state = {
            god1toTest: 'APPOLLO',
            god2toTest: 'HERMES',
            currentIndex: 0,
            firstGod: null,
        }

    }

    getGods() {
        if (this.props.gods.length === 0) {
            return GodList.map((God) => (
                <ItemDiv>
                    <GodCard
                        className={God.name}
                        god={God}
                        onGodClick={() => this.onGodClick(God.name)}
                        selected={this.state.firstGod !== God.name}
                    />
                </ItemDiv>
            ))
        }
        else {
            let GodListShort = [];
            for (let i = 0, l = GodList.length; i < l; i++) {
                let God = GodList[i];
                if (this.props.gods.includes(God.name)) {
                    GodListShort.push(God)
                }
            }
            return GodListShort.map((God) => (
                <ItemDiv>
                    <GodCard
                        className={God.name}
                        god={God}
                        onGodClick={() => this.onGodClick(God.name)}
                        selected={this.state.firstGod !== God.name}
                    />
                </ItemDiv>
            ))
        }
    }

    onGodClick(name) {
        if (this.props.gods.length !== 0) {
            this.selectHero(name);
        }
        else if(this.state.firstGod == null) {
            this.setState({firstGod: name});
        }
        else if(this.state.firstGod ) {
            this.selectHeroes(name);
        }
    }

    selectHeroes(god) {
        fetch(`${getDomain()}/games/${this.props.gameId}/gods`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                godName1: this.state.firstGod,
                godName2: god
            })
        })
            .then(response => {
                if (!response.ok) {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert(`Something went wrong when choosing the gods.`);
            });
    }

    selectHero(god) {
        fetch(`${getDomain()}/games/${this.props.gameId}/gods?playerId=${localStorage.getItem('id')}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                godName: god
            })
        })

            .then(response => {
                if (!response.ok) {
                    throw response
                }
            })
            .catch(err => {
                alert(`Something went wrong when choosing a god.`);
            });
    }

    leaveGame() {
        fetch(`${getDomain()}/games/${this.props.gameId}?userId=${localStorage.getItem('id')}`, {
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
                console.log(response.json());
                if(!response.ok) { //todo backend bug fix.
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when cancelling the game.");
            });
    }

    render() {
        //the opponent is picking
        if((this.props.currentPlayer.toString() === localStorage.getItem('id') && this.props.gods.length === 0)
            || (this.props.currentPlayer.toString() !== localStorage.getItem('id') && this.props.gods.length !== 0)) {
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
                                        items={this.getGods()}
                                        buttonsDisabled={true}
                                        stagePadding={{
                                            paddingLeft: 10,
                                            paddingRight: 10,
                                        }}
                                        onSlideChanged={(e) => { this.setState({ currentIndex: e.item })}}
                                        startIndex={this.state.currentIndex}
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
                                this.selectHero(this.state.god1toTest)
                            }}
                        >
                            Test if choosing a god works (${this.state.god1toTest})
                        </Button>
                        <Button
                            width="50%"
                            onClick={() => {
                                this.selectHero(this.state.god2toTest)
                            }}
                        >
                            Test if choosing a god works (${this.state.god2toTest})
                        </Button>
                    </ButtonContainer>
                </BaseContainer>
            );
        }
        else {
            //opponent is picking
            return (
                <BaseContainer>
                    <SantoriniLogo/>
                    <FormContainer>
                        <Form>
                            <Title>Waiting for your opponent to pick a GOD!</Title>
                            Please wait.
                            <Spinner />
                            <ButtonContainer>
                                <Button onClick={() => {this.leaveGame();}}>Leave Game</Button>
                            </ButtonContainer>
                        </Form>
                    </FormContainer>
                </BaseContainer>
            );
        }
    }
}

/**
 * You can get access to the history object's properties via the withRouter.
 * withRouter will pass updated match, location, and history props to the wrapped component whenever it renders.
 */
export default withRouter(GodSelect);