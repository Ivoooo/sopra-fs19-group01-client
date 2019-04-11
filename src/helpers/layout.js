import styled from "styled-components";
import img from "./Santorini_Background.png"

export const DESKTOP_WIDTH = 1160;
export const SMALL_LAPTOPS_WIDTH = 970;
export const TABLETS_WIDTH = 750;
export const SMALL_WIDTH = 768;

export const BaseContainer = styled.div`
  height: 100vh;
  margin-left: auto;
  padding-left: 15px;
  margin-right: auto;
  padding-right: 15px;
  background-color: rgb(255,255,255);
  background-image: url("${img}");
  background-position: 50% 0;
  background-size: auto 93%;
  background-repeat: no-repeat;
`;
