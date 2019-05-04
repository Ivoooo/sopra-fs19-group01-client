import React from "react";
import { BrowserRouter, Redirect, Route, Switch } from "react-router-dom";
import { GameGuard } from "../routeProtectors/GameGuard";
import GameRouter from "./GameRouter";
import { LoginGuard } from "../routeProtectors/LoginGuard";
import Login from "../../login/Login";
import Register from "../../register/Register";
import Edit from "../../profile/Edit";
import Home from "../../home/Home";

/**
 * Main router of your application.
 * In the following class, different routes are rendered. In our case, there is a Login Route with matches the path "/login"
 * and another Router that matches the route "/game".
 * The main difference between these two routes is the following:
 * /login renders another component without any sub-route
 * /game renders a Router that contains other sub-routes that render in turn other react components
 * Documentation about routing in React: https://reacttraining.com/react-router/web/guides/quick-start
 */

//todo some of the game and app routers aren't Guarded.
class AppRouter extends React.Component {
    render() {
        return (
            <BrowserRouter>
                <Switch>
                        <Route
                            path="/game"
                            render={() => (
                                <GameGuard>
                                    <GameRouter base={"/game"} />
                                </GameGuard>
                            )}
                        />
                        <Route
                            path="/profile"
                            render={() => (
                                <GameGuard>
                                    <GameRouter base={"/profile"} />
                                </GameGuard>
                            )}
                        />
                        <Route
                            path="/edit"
                            exact
                            render={() => (
                                <GameGuard>
                                    <Edit />
                                </GameGuard>
                            )}
                        />
                        <Route
                            path="/login"
                            exact
                            render={() => (
                                <LoginGuard>
                                    <Login />
                                </LoginGuard>
                            )}
                        />
                        <Route path="/" exact render={() => <Redirect to={"/home"} />} />
                        <Route
                            path ="/register"
                            exact
                            render={() => (
                                <Register />
                            )}
                        />
                        <Route
                            path ="/home"
                            exact
                            render={() => (
                                <Home />
                            )}
                        />
                </Switch>
            </BrowserRouter>
        );
    }
}
/*
* Don't forget to export your component!
 */
export default AppRouter;
