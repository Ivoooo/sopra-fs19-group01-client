import React from "react";
import {Box, Container3D, Cylinder, Sphere, StandardMaterial} from "react-babylonjs";
import * as BABYLON from "babylonjs";
import Building from "../../components/shared/models/Building";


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

const getXCord = (x) => {
    return x*5
};

const getZCord = (z) => {
    return z*5
};

const threeBaseLevel = (x, z, color) => {
    let xCord = getXCord(x);
    let zCord = getZCord(z);
    let name = x.toString() +"/"+ z.toString() + "l0";

    return (
        <Box name={name}
             key={name}
             height={1}
             width={5} depth={5}
             position={new BABYLON.Vector3(xCord, 0, zCord)}
        >
            <StandardMaterial   name={"grass"}
                                diffuseColor={new BABYLON.Color3.FromHexString(color)}/>
        </Box>
    )
};

const threeFirstLevel = (x, z) => {
    let xCord = getXCord(x);
    let zCord = getZCord(z);
    let name = x.toString() +"/"+ z.toString() + "l1";

    return (
        <Cylinder name={name}
                  key={name}
                  height={2.3}
                  diameterBottom={6}
                  diameterTop={5.25}
                  tessellation={4}
                  position={new BABYLON.Vector3(xCord, 1.65, zCord)}
                  rotation={new BABYLON.Vector3(0, Math.PI/4, 0)}
        >
            <StandardMaterial   name={"white"}
                                diffuseColor={new BABYLON.Color3.FromHexString("#fefdfb")}/>
        </Cylinder>
    )
};

const threeSecondLevel = (x, z) => {
    let xCord = getXCord(x);
    let zCord = getZCord(z);
    let name = x.toString() +"/"+ z.toString() + "l2";

    return (
        <Box name={name}
             key={name}
             height={2.3}
             width={3.5}
             depth={3.5}
             position={new BABYLON.Vector3(xCord, 3.95, zCord)}
        >
            <StandardMaterial   name={"white"}
                                diffuseColor={new BABYLON.Color3.FromHexString("#fefdfb")}/>
        </Box>
    )
};

const threeThirdLevel = (x, z) => {
    let xCord = getXCord(x);
    let zCord = getZCord(z);
    let name = x.toString() +"/"+ z.toString() + "l3";

    return (
        <Cylinder name={name}
                  key={name}
                  height={1.8}
                  diameterTop={3.5}
                  diameterBottom={3.5}
                  position={new BABYLON.Vector3(xCord, 6, zCord)} >
            <StandardMaterial   name={"white"}
                                diffuseColor={new BABYLON.Color3.FromHexString("#fefdfb")}/>
        </Cylinder>
    )
};

const threeBlocked = (x, y, z) => {
    let xCord = getXCord(x);
    let zCord = getZCord(z);
    let name = x.toString() +"/"+ z.toString() + "blocked";

    return (
        <Sphere name={name}
                key={name}
                position={new BABYLON.Vector3(xCord, y, zCord)}
                diameter={3.5}
        >
            <StandardMaterial   name={"White"}
                                diffuseColor={new BABYLON.Color3.FromHexString("#145b90")}/>
        </Sphere>
    )
};

const threeBuildingBase = (x, z, level, color) => {
    let cords = x.toString() + z.toString() + level.toString() + "base";

    if(level === 0) {
        return (
            <Container3D name={cords}
                         key={cords}
            >
                {threeBaseLevel(x, z, color)}
            </Container3D>
        )
    }
    else if(level === 1) {
        return (
            <Container3D name={cords}
                         key={cords}
            >
                {threeBaseLevel(x, z, color)}
                {threeFirstLevel(x, z)}
            </Container3D>
        )
    }
    else if(level === 2) {
        return (
            <Container3D name={cords}
                         key={cords}
            >
                {threeBaseLevel(x, z, color)}
                {threeFirstLevel(x, z)}
                {threeSecondLevel(x, z)}
            </Container3D>
        )
    }
    else {
        return (
            <Container3D name={cords}
                         key={cords}
            >
                {threeBaseLevel(x, z, color)}
                {threeFirstLevel(x, z)}
                {threeSecondLevel(x, z)}
                {threeThirdLevel(x, z)}
            </Container3D>
        )
    }
};



export const ThreeBuilding = props => {
    let input = new Building(props.building);
    let cords = input.x.toString() + input.y.toString() + input.level.toString() + "full";
    let color = "#416d33";
    let height = getHeight(input.level);

    if ((input.x%2 === 0 && input.y%2 === 0) || (input.x%2 === 1 && input.y%2 === 1)) {
        color = "#91c474"
    }
    if(!input.blocked) {
        return (
            threeBuildingBase(input.x, input.y, input.level, color)
        )
    }
    else {
        return (
            <Container3D name={cords}
                         key={cords}
            >
                {threeBuildingBase(input.x, input.y, input.level, color)}
                {threeBlocked(input.x, height, input.y)}
            </Container3D>
        )
    }
};