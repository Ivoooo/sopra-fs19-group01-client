import {Box, Cylinder, Sphere, StandardMaterial} from "react-babylonjs";
import * as BABYLON from "babylonjs";
import React from "react";


const getHeight = (level) => {
    if(level === 0) {
        return (0.5)
    }
    else if(level === 1) {
        return (2.8)
    }
    else if(level === 2) {
        return (5.1)
    }
    else {
        return (6.5)
    }
};



export const ThreeBuildButton = props => {
    let xCord = props.x * 5;
    let zCord = props.y * 5;
    let name = props.x.toString() + "/" + props.y.toString() + "l" + props.level.toString() + "button";

    if (props.dome === false) {
        if (props.level === 0) {
            return (
                <Cylinder name={name}
                          key={name}
                          height={2.3}
                          diameterBottom={6}
                          diameterTop={5.25}
                          tessellation={4}
                          position={new BABYLON.Vector3(xCord, 1.65, zCord)}
                          rotation={new BABYLON.Vector3(0, Math.PI/4, 0)}
                          visibility={0.5}
                >
                    <StandardMaterial   name={"white"}
                                        diffuseColor={new BABYLON.Color3.FromHexString("#fefdfb")}

                    />

                </Cylinder>
            )
        }

        else if (props.level === 1) {
            return (
                <Box name={name}
                     key={name}
                     height={2.3}
                     width={3.5}
                     depth={3.5}
                     position={new BABYLON.Vector3(xCord, 3.95, zCord)}
                     visibility={0.5}
                >
                    <StandardMaterial   name={"white"}
                                        diffuseColor={new BABYLON.Color3.FromHexString("#fefdfb")}
                    />
                </Box>
            )
        }
        else if (props.level ===2) {
            return (
                <Cylinder name={name}
                          key={name}
                          height={1.8}
                          diameterTop={3.5}
                          diameterBottom={3.5}
                          position={new BABYLON.Vector3(xCord, 6, zCord)}
                          visibility={0.5}
                >
                    <StandardMaterial   name={"white"}
                                        diffuseColor={new BABYLON.Color3.FromHexString("#fefdfb")}
                    />
                </Cylinder>
            )
        }
        else {
            return (
                <Sphere name={name}
                        key={name}
                        position={new BABYLON.Vector3(xCord, 6.5, zCord)}
                        diameter={3.5}
                        visibility={0.5}
                >
                    <StandardMaterial   name={"White"}
                                        diffuseColor={new BABYLON.Color3.FromHexString("#145b90")}
                    />
                </Sphere>
            )
        }
    }
    else {
        let y = getHeight(props.level);
        return (
            <Sphere name={name}
                    key={name}
                    position={new BABYLON.Vector3(xCord, y, zCord)}
                    diameter={3.5}
                    visibility={0.5}
            >
                <StandardMaterial   name={"White"}
                                    diffuseColor={new BABYLON.Color3.FromHexString("#145b90")}
                />
            </Sphere>
        )
    }

};