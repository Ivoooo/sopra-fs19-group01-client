import styled from "styled-components";
import img from "./Santorini_Background.png"

export const BaseContainer = styled.div`
  height: 90vh;
  margin-left: auto;
  padding-left: 15px;
  margin-right: auto;
  padding-right: 15px;
  background-color: rgb(255,255,255);
  background-image: url("${img}");
  background-position: 50% 0;
  background-size: auto 100%;
  background-repeat: no-repeat;
`;
