import React from "react";
import {Box, Container3D, Cylinder, Scene, Sphere, StandardMaterial} from "react-babylonjs";
import * as BABYLON from "babylonjs";

export const ThreePlayingField = () => {
    return(
        <Container3D nmae = "PlayingField">
            <Cylinder name="Water"
                      height={0.1}
                      diameterBottom={500}
                      diameterTop={500}
                      position={new BABYLON.Vector3(10, -5, 10)}

            >
                <StandardMaterial   name={"water"}
                                    diffuseColor={new BABYLON.Color3.FromHexString("#54b2e0")}/>
            </Cylinder>
            <Box name="Base"
                 height={0.2}
                 width={25.5}
                 depth={25.5}
                 position={new BABYLON.Vector3(10, 0.3, 10)}
            >
                <StandardMaterial   name={"base"}
                                    diffuseColor={new BABYLON.Color3.FromHexString("#fefdfb")}/>
            </Box>
            <Box name="Grass"
                 height={0.1}
                 width={30}
                 depth={30}
                 position={new BABYLON.Vector3(10, 0.2, 10)}
            >
                <StandardMaterial   name={"grass"}
                                    diffuseColor={new BABYLON.Color3.FromHexString("#416d33")}/>
            </Box>
            <Box name="Rock"
                 height={10}
                 width={30}
                 depth={30}
                 position={new BABYLON.Vector3(10, -4.8, 10)}
            >
                <StandardMaterial   name={"rock"}
                                    diffuseColor={new BABYLON.Color3.FromHexString("#633e1d")}/>
            </Box>
        </Container3D>
    )
};