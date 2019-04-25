import React from "react";
import {Cylinder, Sphere, StandardMaterial} from "react-babylonjs";
import * as BABYLON from "babylonjs";

const getHeight = (level) => {
    if(level === 0) {
        return (1.3)
    }
    else if(level === 1) {
        return (3.6)
    }
    else if(level === 2) {
        return (5.9)
    }
    else {
        return (7.7)
    }
};


export const ThreeWorker = (xCord, yCord, level, color, id) => {
    let x = xCord*5;
    let z = yCord*5;
    let y= getHeight(level);

    return (
        <Cylinder name={id}
                  height={1.6}
                  diameterBottom={1.2}
                  diameterTop={1}
                  position={new BABYLON.Vector3(x, y, z)}
        >
            <StandardMaterial   name={"coat"}
                                diffuseColor={new BABYLON.Color3.FromHexString(color)}/>
        </Cylinder>
    )
};