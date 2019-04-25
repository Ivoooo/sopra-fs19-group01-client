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
import WaitingScreenChallenger from "./WaitingScreenChallenger";
import WaitingScreenOpponent from "./WaitingScreenOpponent";
import User from "../shared/models/User";
import Game from "../shared/models/Game";
import Ingame from "./Ingame";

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

class Lobby extends React.Component {
    constructor() {
        super();
        this.state = {
            users1: null,
            profileUser: null,
            gameStatus: null, // 'running, 'opponent' or 'challenger' to redirect
        };
        this.findGame();
        this.getUsers();
    }

    //input the needed changes and change the this.props.history.push
    //id, token and status have a default value!
    editProfile(id = localStorage.getItem(id), token = localStorage.getItem('token'), status = 'ONLINE',
                name = null, username = null, birthday = null) {
        fetch(`${getDomain()}/users/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                username: username,
                birthdayDate: birthday,
                token: token,
                status: status
            })
        })
            .then(response => {
                if (response.status === 404) {
                    alert("This user does not exist");
                    this.props.history.push(`/register`);
                }
                else if(response.status === 403) {
                    alert("You can only edit your own user information")
                }
                else if (response.status === 409) {
                    alert("This username already exists");
                    this.props.history.push(`/edit`);
                }
                else {
                    localStorage.clear();
                    this.props.history.push(`/login`) //this needs to be changed on depending on situation
                }
            })
            .catch(err => {
                if (err.message.match(/Failed to fetch/)) {
                    alert("The server cannot be reached. Did you start it?");
                } else {
                    alert(`Something went wrong when editing your profile: ${err.message}`);
                }
            });
    }

    //todo check if it is possible to challenge opponent (or he's ingame / challenged)
    ChallengeEnemy(gameType, opponentId) {
        fetch(`${getDomain()}/games?ownerId=${localStorage.getItem('id')}&opponentId=${opponentId}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                ownerToken: localStorage.getItem("token"),
                gameType: gameType
            })
        })
            /*
            .then( game => {
                console.log(game);
                console.log(game.toString())
                console.log(game.id)
            })*/

            .then(response => {
                if (response.ok) {
                    this.findGame()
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

    challengeToBasicGame (opponentId) {
        this.ChallengeEnemy('BASIC', opponentId)
    }

    challengeToGodGame (opponentId) {
        this.ChallengeEnemy('GODPOWER', opponentId)
    }

    findGame() {
        fetch(`${getDomain()}/games`, {
            method: "GET",
        })
            .then(response => {
                if (response.ok) {
                    response.json()
                        .then(async games => {
                            console.log(games);
                            for (let i in games) {
                                if (games.hasOwnProperty(i)) {
                                    if (games[i]['ownerToken'] === localStorage.getItem('token')) {
                                        if (games[i]['status'] === 'RUNNING') {
                                            this.setState({gameStatus: 'running'}) //todo possibly needs to redirect to god select
                                        }
                                        else if (games[i]['status'] === 'PENDING') {
                                            this.setState({gameStatus: 'challenger'});
                                        }
                                    } else if (String(games[i]['challengedUserId']) === localStorage.getItem('id')) {
                                        if (games[i]['status'] === 'RUNNING') {
                                            this.setState({gameStatus: 'running'}) //todo possibly needs to redirect to god select
                                        }
                                        else if (games[i]['status'] === 'PENDING') {
                                            this.setState({gameStatus: 'opponent'});
                                        }
                                    }
                                }
                            }
                        })
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                if (err.message.match(/Failed to fetch/)) {
                    alert("The server cannot be reached. Did you start it?");
                } else {
                    alert(`Something went wrong when checking if the user has been challenged: ${err.message}`);
                }
            });
    }

    getUsers() {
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

    //todo check if user is busy (server sends a new attribute now.)
    ChallengeButton(user) {
        if (localStorage.getItem("token") !== user.token) {
            return (
                <PopupContainer>
                    <Popup trigger={<Button width="100%"
                                            disabled={user.status !== "ONLINE"}>
                        Challenge </Button>}
                           position="left center"
                           contentStyle={{
                               border: "none",
                               padding: "0px",
                               backgroundColor: "rgb(0,0,0,0)",
                               borderRadius: "13px"
                           }}
                           arrow={false}
                    >
                        <PopupForm>
                            <ButtonContainer>
                                <Button onClick={() => {
                                    this.challengeToBasicGame(user.id);
                                }}>
                                    Basic Game
                                </Button>
                            </ButtonContainer>
                            <ButtonContainer>
                                <Button onClick={() => {
                                    this.challengeToGodGame(user.id);
                                }}>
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
        this.interval = setInterval(() => {this.findGame(); this.getUsers()}, 1000); //to trigger reloading
    }

    componentWillUnmount() { //to prevent errors when constantly reloading
        clearInterval(this.interval);
    }

    render() {
        if (this.state.profileUser !== null) {
            return <Profile user={this.state.profileUser}/>;
        }

        if (this.state.gameStatus === 'running') {
            this.props.history.push('/game/ingame');
        }
        else if (this.state.gameStatus === 'opponent') {
            return <WaitingScreenOpponent/>;
        }
        else if (this.state.gameStatus === 'challenger') {
            return <WaitingScreenChallenger/>;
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
                                    this.editProfile(localStorage.getItem('id'),localStorage.getItem('token'), 'OFFLINE');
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

export default withRouter(Lobby);