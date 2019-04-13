import React from "react";
import styled from "styled-components";
import { BaseContainer } from "../../helpers/layout";
import { getDomain } from "../../helpers/getDomain";
import Player from "../../views/design/Player";
import { Spinner } from "../../views/design/Spinner";
import { Button } from "../../views/design/Button";
import { withRouter } from "react-router-dom";
import Profile from "../profile/Profile";
import { SantoriniLogo } from "../../views/SantoriniLogo";
import { Form } from "../../views/design/Form"
import { FormContainer } from "../../views/design/FormContainer"
import { PlayerContainer } from "../../views/design/PlayerContainer";
import { ButtonContainer } from "../../views/design/ButtonContainer";
import {Title} from "../../views/design/Title";

const UserDiv = styled.div`
    max-height: 300px;
    overflow: scroll;

`;
const Users = styled.ul`
  list-style: none;
  padding-left: 0;
`;

class Game extends React.Component {
  constructor() {
    super();
    this.state = {
      users1: null,
        profileUser: null
    };
  }

  logout(id) {
    fetch(`${getDomain()}/login/${id}`, {
        method: "POST"
      }).catch(err => {
        console.log(err);
        alert("Something went wrong logging out: " + err);
    });
    localStorage.removeItem("id");
    localStorage.removeItem("token");
    this.props.history.push("/login");
  }

  componentDidMount() {
    fetch(`${getDomain()}/users`, {
      method: "GET"
    })
        .then(response => response.json())
        .then(async users => {
          console.log(users);
          const userList1 = users._embedded.userList;

          this.setState({ users1: userList1 });
        })
        .catch(err => {
          console.log(err);
          alert("Something went wrong fetching the users: " + err);
        });
  }

  render() {
      if (this.state.profileUser !== null) {
        return <Profile user={this.state.profileUser}/>;
      }
      return (
        <BaseContainer>
            <SantoriniLogo/>
            <FormContainer>
                <Form>
                    <Title>Lobby</Title>
                    {!this.state.users1 ? (
                        <Spinner />
                    ) : (
                        <UserDiv>
                            <Users>
                                {this.state.users1.map(user => {
                                    return (
                                        <PlayerContainer key={user.id} onClick={() => {
                                            this.setState({profileUser: user});}
                                        }>
                                            <Player user={user} />
                                        </PlayerContainer>

                                    );
                                })}
                            </Users>
                        </UserDiv>
                    )}
                    <ButtonContainer>
                    <Button
                        width="100%"
                        onClick={() => {
                            this.logout(localStorage.getItem("id"));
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

export default withRouter(Game);
