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
            users1: [],
            profileUser: null,

            gameId: null,
            gameStatus: null, // 'CHALLENGED' or 'CHALLENGER' or 'RUNNING'
            gameType: null, //'BASIC' OR 'GODGAME'
            opponentName: null,

            gameBlockList: 0, //if the game has been finished/deleted there's no need to call it endlessly
        };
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
                    localStorage.clear();
                    this.props.history.push(`/login`);
                }
                else if(response.status === 403) {
                    localStorage.clear();
                    alert("You can only edit your own user information");
                    this.props.history.push(`/login`);

                }
                else if (response.status === 409) {
                    localStorage.clear();
                    alert("This username already exists");
                    this.props.history.push(`/login`);
                }
                else {
                    localStorage.clear();
                    this.props.history.push(`/login`) //this needs to be changed on depending on situation
                }
            })
            .catch(err => {
                console.log(err);
                localStorage.clear();
                alert(`Something went wrong when logging out.`);
            });
    }

    ChallengeEnemy(gameType, opponentId) {
        console.log(JSON.stringify({
            ownerId: localStorage.getItem('id'),
            opponentId: opponentId,
            ownerToken: localStorage.getItem("token"),
            gameType: gameType,
        }));

        fetch(`${getDomain()}/games`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                ownerId: localStorage.getItem('id'),
                opponentId: opponentId.toString(),
                ownerToken: localStorage.getItem("token"),
                gameType: gameType,
            })
        })

            .then(response => {
                if (response.ok) {
                    console.log(response.json());
                    this.getUsers() //todo convert json instead of calling again. - not a high priority.
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert(`Something went wrong when challenging the player.`);
            });
    }

    challengeToBasicGame (opponentId) {
        this.ChallengeEnemy('BASIC', opponentId)
    }

    challengeToGodGame (opponentId) {
        this.ChallengeEnemy('GODPOWER', opponentId)
    }

    //checks if the players have been deleted.
    //If not the user is not challenge-able and will cause problems when abandoning the next game.
    deletePlayer(game) {
        if (game['players'].length !== 0) {
            for(let i = 0; i < game['players'].length; ++i) {
                if (game['players'][i]['token'] === localStorage.getItem('token')) {
                    //todo update the request once the new API is online
                    //YOU CAN SIMPLY COPY THE CODE FROM leaveGame() in Ingame.js. (Only the second request!!)
                    //need to change /$(this.state.gameId)/ --> /${game['id']}/
                    fetch(`${getDomain()}/games/${game['id']}/players?playerId=${localStorage.getItem('id')}`, {
                        method: "DELETE",
                        headers: {
                            "Content-Type": "application/json"
                        },
                    })
                        .then(response => {
                            if(!response.ok) {
                                throw response
                            }
                        })
                        .catch(err => {
                            console.log(err);
                            alert("Something went wrong when deleting the PlayerId (leaving the game).");
                        });
                }
            }
        }
    }

    //updated the GameInfos if the user is in a game.
    updateGameData() {
        fetch(`${getDomain()}/games/${this.state.gameId}`, {
            method: "GET",
        })
            .then(response => {
                if(response.ok) {
                    response.json()
                        .then(game => {
                            if (game['status'] === 'DELETED' || game['status'] === 'FINISHED') {
                                this.setState({gameStatus: null, gameType: null, gameId: null, gameBlockList: game['id']});
                                this.deletePlayer(game);
                            }
                            else if (game['status'] === 'RUNNING') {
                                this.setState({gameStatus: game['status'], gameType: game['gameType']});
                            }
                            else if(game['status'] === 'PENDING') {
                                if (game['challengedUserId'].toString() === localStorage.getItem('id').toString()) {
                                    this.getName(null, game['ownerToken']);
                                    this.setState({gameStatus: 'CHALLENGED', gameType: game['gameType']})
                                }
                                else {
                                    this.getName(game['challengedUserId']);
                                    this.setState({gameStatus: 'CHALLENGER', gameType: game['gameType']})
                                }
                            }
                            else {
                                //There should be something left but just to make sure
                                console.log("updateGameData() Error, this shouldn't happen");
                                this.setState({gameStatus: null, gameType: null, gameId: null})
                            }
                        })
                }
                else {
                    throw response
                }
            })
            .catch(err => {
                console.log(err);
                alert("Something went wrong when getting the game.");
            })
    }

    //checks if the user is in a game from the user1-List
    getGame() {
        this.state.users1.forEach(item => {
            if (item['id'].toString() === localStorage.getItem('id').toString()) {
                if (this.state.gameBlockList !== item['challengedInGame']) {
                    this.setState({gameId: item['challengedInGame']});
                }
            }
        })
    }

    //checks the name of the opponent from the user1-List
    //You need to give the id and/or the token
    getName(id = null, token = null) {
        if(id != null) {
            id = id.toString()
        }
        if(token != null) {
            token = token.toString()
        }
        this.state.users1.forEach(item => {
            if (item['id'].toString() === id || item['token'] === token) {
                console.log('Opponent name found!');
                this.setState({opponentName: item['username']});
            }
        })
    }

    //updates all users and check if you are in a game.
    getUsers() {
        fetch(`${getDomain()}/users`, {
            method: "GET"
        })
            .then(response => response.json())
            .then(async users => {
                console.log(users);
                const userList1 = users._embedded.userList;

                this.setState({ users1: userList1 });
                this.getGame();
            })
            .catch(err => {
                console.log(err);
                console.log("Something went wrong fetching the users.");
            });
    }

    ChallengeButton(user) {
        if (localStorage.getItem("token") !== user.token && user.status === "ONLINE") {
            return (
                <PopupContainer>
                    <Popup trigger={<Button width="100%"
                                            disabled={user.challengedInGame !== null}>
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
        this.interval = setInterval(() => {
            if(this.state.gameId == null) {
                this.getUsers();
            }
            else {
                this.updateGameData();
            }
        }, 500); //to trigger reloading
    }

    componentWillUnmount() { //to prevent errors when constantly reloading
        clearInterval(this.interval);
    }

    render() {
        //Edit Profile
        if (this.state.profileUser != null) {
            return <Profile user={this.state.profileUser}/>;
        }

        //Game related
        if (this.state.gameId != null && this.state.gameStatus == null){
            this.updateGameData();
        }

        if (this.state.gameStatus === 'RUNNING') {
            if (this.state.gameType === 'BASIC') {
                this.props.history.push('/game/ingame');
            }
            else {
                this.props.history.push('/game/godSelect');
            }
        }
        else if (this.state.gameStatus === 'CHALLENGED') {
            return <WaitingScreenOpponent
                gameId={this.state.gameId}
                gameType={this.state.gameType}
                opponentName={this.state.opponentName}
            />;
        }
        else if (this.state.gameStatus === 'CHALLENGER') {
            return <WaitingScreenChallenger
                gameId={this.state.gameId}
                gameType={this.state.gameType}
                opponentName={this.state.opponentName}
            />;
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