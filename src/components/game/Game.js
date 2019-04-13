import React from "react";
import styled from "styled-components";
import { BaseContainer } from "../../helpers/layout";
import { getDomain } from "../../helpers/getDomain";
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
import Popup from 'reactjs-popup'

const Container = styled.div`
  margin: 6px 0;
  width: 100%;
  padding: 10px;  
  display: flex;
  align-items: center;
  min-height: 62px;
  border-radius: 37px;
  border: 1px solid #633e1d;
  background-color: #fefdfb;
  min-width: 200px;
`;

const PopupContainer = styled.div`
  margin-right: 8px;
  margin-left: auto;
`;

const PopupForm = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding-left: 37px;
  padding-right: 37px;
  padding-bottom: 20px;
  border-radius: 13px;
  border: 1px solid #633e1d;
  background-color: rgb(247, 234, 224, 0.8);
`;

const Avatar = styled.div`
    &:hover {
    transform: translateY(-2px)
  };
  width: 46px;
  height: 46px;
  min-width: 46px;
  border-radius: 46px;
  border: ${props => (props.online ? "#76c56f" : "#cc8579")} 3px solid;
`;

const UserName = styled.div`
  font-weight: bold;
  color: #633e1d;
  margin-left: 10px;
  margin-right: 5px;
  overflow-x: scroll;
`;


const Users = styled.ul`
  max-height: 300px;
  overflow: scroll;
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


    /**Implement the request for the basic game*/
    ChallengeToBasicGame () {
        this.props.history.push('/game/challenge')
    }

    /**Implement the request for the god game*/
    ChallengeToGodGame () {
        this.props.history.push('/game/challenge')
    }

  ChallengeButton(user) {
        if (localStorage.getItem("token") !== user.token) {
            return (
                <PopupContainer>
                    <Popup trigger={<Button width = "100%"
                                            disabled={user.status !== "ONLINE" }>
                        Challenge </Button>}
                           position="left center"
                            contentStyle = {{ border: "none",
                                            padding: "0px",
                                            backgroundColor: "rgb(0,0,0,0)",
                                            borderRadius: "13px"}}
                           arrow = {false}
                    >
                        <PopupForm>
                            <ButtonContainer>
                                <Button onClick={() => {
                                    this.ChallengeToBasicGame();}}>
                                    Basic Game
                                </Button>
                            </ButtonContainer>
                            <ButtonContainer>
                                <Button onClick={() => {
                                    this.ChallengeToGodGame();}}>
                                    God Game
                                </Button>
                            </ButtonContainer>
                        </PopupForm>
                    </Popup>
                </PopupContainer>
            )
        }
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
                            <Users>
                                {this.state.users1.map(user => {
                                    return (
                                        <PlayerContainer key={user.id} >
                                            <Container>
                                                <Avatar online={(user.status === "ONLINE")} onClick={() => {
                                                    this.setState({profileUser: user});}
                                                }/>
                                                <UserName>{user.username}</UserName>
                                                {this.ChallengeButton(user)}
                                            </Container>
                                        </PlayerContainer>

                                    );
                                })}
                            </Users>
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
