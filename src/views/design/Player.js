import React from "react";
import styled from "styled-components";

const Container = styled.div`
  &:hover {
    transform: translateY(-2px);
  }
  margin: 6px 0;
  width: 100%;
  padding: 10px;  
  display: flex;
  align-items: center;
  height: 62px;
  border-radius: 37px;
  border: 1px solid #633e1d;
  background-color: #fefdfb;
  min-width: 200px;
`;

const Avatar = styled.div`
  width: 46px;
  height: 46px;
  min-width: 46px;
  border-radius: 46px;
  border: ${props => (props.online ? "#76c56f" : "#cc8579")} 3px solid;
`;

const UserName = styled.div`
  font-weight: bold;
  color: #633e1d;
  margin-left: 20px;
`;



/**
 * This is an example of a Functional and stateless component (View) in React. Functional components are not classes and thus don't handle internal state changes.
 * Conceptually, components are like JavaScript functions. They accept arbitrary inputs (called “props”) and return React elements describing what should appear on the screen.
 * They are reusable pieces, and think about each piece in isolation.
 * Functional components have to return always something. However, they don't need a "render()" method.
 * https://reactjs.org/docs/components-and-props.html
 * @FunctionalComponent
 */
const Player = ({ user }) => {
    return (
        <Container>
            <Avatar online={(user.status === "ONLINE")} /><UserName>{user.username}</UserName>
        </Container>
    );
};

export default Player;
