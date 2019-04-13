import React from "react";
import { BaseContainer } from "../../helpers/layout";
import {ChallengeBaseGame, ChallengeGodGame} from "../../views/design/Popup"
import { withRouter } from "react-router-dom";
import UserOverview from "../../views/UserOverview";
import { Button } from "../../views/design/Button";
import { ButtonContainer } from "../../views/design/ButtonContainer"
import { Form } from "../../views/design/Form"
import { FormContainer } from "../../views/design/FormContainer"
import { SantoriniLogo } from "../../views/SantoriniLogo"
import { Title } from "../../views/design/Title"
import styled from "styled-components";


const TitleNew = styled(Title)`
  text-transform: unset;
`;

class Profile extends React.Component {
    constructor() {
        super();
        this.state = {
            user: null,
        };
    }

    editButton() {
        if (localStorage.getItem("token") === this.props.user.token) {
            return (
                <ButtonContainer>
                    <Button
                        width="50%"
                        onClick={() => {
                            this.edit();
                        }}
                    >
                        Edit profile
                    </Button>
                </ButtonContainer>
            )
        }
    }

    challengeButton() {
        if (localStorage.getItem("token") !== this.props.user.token) {
            return (
                <ButtonContainer>
                    <ChallengeBaseGame/>
                    <ChallengeGodGame/>
                </ButtonContainer>
            )
        }
    }

    edit() {
        this.props.history.push("/edit");
    }

    back() {
        this.props.history.push("/game")
    }

    render() {
        return (
            <BaseContainer>
                <SantoriniLogo/>
                <FormContainer>
                    <Form>
                        <TitleNew>{this.props.user.username}</TitleNew>
                        <UserOverview user={this.props.user} />
                        {this.editButton()}
                        {this.challengeButton()}
                        <ButtonContainer>
                            <Button
                                width="50%"
                                onClick={() => {
                                    this.back();
                                }}
                            >
                                Back to profiles
                            </Button>
                        </ButtonContainer>
                    </Form>
                </FormContainer>
            </BaseContainer>

        );
    }
}

export default withRouter(Profile);
