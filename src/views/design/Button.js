import styled from "styled-components";

export const Button = styled.button`
  &:hover {
    transform: ${props => (props.disabled ? "none" : "translateY(-2px)")}
  };
  padding: 6px;
  font-weight: 700;
  text-transform: uppercase;
  font-size: 13px;
  text-align: center;
  color: rgb(255,255,255);
  width: ${props => props.width || null};
  min-height: 35px;
  min-width: 120px;
  border: 1px solid #633e1d;
  border-radius: 20px;
  cursor: ${props => (props.disabled ? "default" : "pointer")};
  background-color: ${props => (props.disabled ? "#cc8579" : "#00b3e3") || props.color};
  transition: all 0.3s ease;
`;
