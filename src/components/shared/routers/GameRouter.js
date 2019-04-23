import React from "react";
import styled from "styled-components";
import { Redirect, Route } from "react-router-dom";
import Lobby from "../../game/Lobby";
import WaitingScreenChallenger from "../../game/WaitingScreenChallenger";
import WaitingScreenOpponent from "../../game/WaitingScreenOpponent";
import Ingame from "../../game/Ingame";
import GodSelect from "../../game/GodSelect";

const Container = styled.div`
  display: flex;
  flex-direction: column;
`;

class GameRouter extends React.Component {
  render() {
    /**
     * "this.props.base" is "/app" because as been passed as a prop in the parent of GameRouter, i.e., App.js
     */
    return (
      <div>
        <Route
          exact
          path={`${this.props.base}/dashboard`}
          render={() => <Lobby />}
        />

        <Route
            exact
            path={`${this.props.base}/challenge`}
            render={() => <WaitingScreenChallenger />}
        />

          <Route
              exact
              path={`${this.props.base}/challenged`}
              render={() => <WaitingScreenOpponent />}
          />

        <Route
          exact
          path={`${this.props.base}`}
          render={() => <Redirect to={`${this.props.base}/dashboard`} />}
        />

          <Route
              exact
              path={`${this.props.base}/ingame`}
              render={() => <Ingame />}
          />

          <Route
              exact
              path={`${this.props.base}/godSelect`}
              render={() => <GodSelect />}
          />
      </div>
    );
  }
}
/*
* Don't forget to export your component!
 */
export default GameRouter;
