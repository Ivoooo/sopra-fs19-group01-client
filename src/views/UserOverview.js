import React from "react";
import styled from "styled-components";

const Container = styled.div`
  padding: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const Avatar = styled.div`
  left: 50%;
  width: 100px;
  height: 100px;
  min-width: 100px;
  background-color: rgb(247, 234, 224);
  border-radius: 100px;
  border: ${props => (props.online ? "#76c56f" : "#cc8579")} 3px solid;
`;

const GeneralContainer = styled.div`
    width: 200px;
    padding: 15px;
`;

const Username = styled.div`
  color: #633e1d;
  text-align: right;
`;

const Birthday = styled.div`
  color: #633e1d;
  text-align: left;
`;


/**
 * This is an example of a Functional and stateless component (View) in React. Functional components are not classes and thus don't handle internal state changes.
 * Conceptually, components are like JavaScript functions. They accept arbitrary inputs (called “props”) and return React elements describing what should appear on the screen.
 * They are reusable pieces, and think about each piece in isolation.
 * Functional components have to return always something. However, they don't need a "render()" method.
 * https://reactjs.org/docs/components-and-props.html
 * @FunctionalComponent
 */
const UserOverview = ({ user }) => {
    return (
        <Container>
            <GeneralContainer><Username>{user.name}</Username></GeneralContainer>
            <Avatar online={(user.status === "ONLINE")} />
            <GeneralContainer><Birthday>{user.birthdayDate}</Birthday></GeneralContainer>
        </Container>
    );
};

export default UserOverview;