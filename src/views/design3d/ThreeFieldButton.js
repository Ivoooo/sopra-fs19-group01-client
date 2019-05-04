import React from "react";
import {Cylinder, Box, StandardMaterial} from "react-babylonjs";
import * as BABYLON from "babylonjs";

const getHeight = (level) => {
    if(level === 0) {
        return (0.51)
    }
    else if(level === 1) {
        return (2.81)
    }
    else if(level === 2) {
        return (5.11)
    }
    else {
        return (6.91)
    }
};



export const ThreeFieldButton = props => {
    let xCord = props.x * 5;
    let zCord = props.y * 5;
    let height = getHeight(props.level);
    let name = props.x.toString() + "/" + props.y.toString() + "l" + props.level.toString() + "button";

    if (props.level > 2) {
        return (
            <Cylinder  name={name}
                       key={name}
                       height={0.02}
                       diameterTop={3.2}
                       diameterBottom={3.2}
                       position={new BABYLON.Vector3(xCord, height, zCord)}
                       /**enableEdgesRendering={true}
                       edgesWidth={4.0}
                       edgesColor={new BABYLON.Color4(0,0,1,1)}*/

            >
                <StandardMaterial   name={name+"mat"}
                                    diffuseColor={new BABYLON.Color3.FromHexString("#ffbfb3")}

                />
            </Cylinder>
        )
    }
    else {
        return (
            <Box  name={name}
                  key={name}
                  height={0.02}
                  width={3}
                  depth={3}
                  position={new BABYLON.Vector3(xCord, height, zCord)}
            >
                <StandardMaterial   name={name+"mat"}
                                    diffuseColor={new BABYLON.Color3.FromHexString("#ffbfb3")}

                />
            </Box>
        )
    }
};