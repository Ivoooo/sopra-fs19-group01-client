import styled from "styled-components";

export const Button = styled.button`
  &:hover {
    transform: translateY(-2px);
  }
  padding: 6px;
  font-weight: 700;
  text-transform: uppercase;
  font-size: 13px;
  text-align: center;
  color: rgb(255,255,255);
  width: ${props => props.width || null};
  height: 35px;
  border: 1px solid #633e1d;
  border-radius: 20px;
  cursor: ${props => (props.disabled ? "default" : "pointer")};
  opacity: ${props => (props.disabled ? 0.7 : 1)};
  background-color: #00b3e3;
  transition: all 0.3s ease;
`;
