import React from "react";
import {Box, Container3D, Cylinder, Sphere, StandardMaterial} from "react-babylonjs";
import * as BABYLON from "babylonjs";
import Building from "../../components/shared/models/Building";

const threeBaseLevel = (x, z, color) => {
    return (
        <Box name="0" height={1} width={5} depth={5} position={new BABYLON.Vector3(x, 0, z)} >
            <StandardMaterial diffuseColor={new BABYLON.Color3.FromHexString(color)}/>
        </Box>
    )
};

const threeFirstLevel = (x, z) => {
    return (
        <Cylinder name="1"
                  height={2.3}
                  diameterBottom={6}
                  diameterTop={5.25}
                  tessellation={4}
                  position={new BABYLON.Vector3(x, 1.65, z)}
                  rotation={new BABYLON.Vector3(0, Math.PI/4, 0)}
        >
            <StandardMaterial diffuseColor={new BABYLON.Color3.FromHexString("#fefdfb")}/>
        </Cylinder>
    )
};

const threeSecondLevel = (x, z) => {
    return (
        <Box name="2"
             height={2.3}
             width={3.5}
             depth={3.5}
             position={new BABYLON.Vector3(x, 3.95, z)}
        >
            <StandardMaterial diffuseColor={new BABYLON.Color3.FromHexString("#fefdfb")}/>
        </Box>
    )
};

const threeThirdLevel = (x, z) => {
    return (
        <Cylinder name="3"
                  height={1.8}
                  diameterTop={3.5}
                  diameterBottom={3.5}
                  position={new BABYLON.Vector3(x, 6, z)} >
            <StandardMaterial diffuseColor={new BABYLON.Color3.FromHexString("#fefdfb")}/>
        </Cylinder>
    )
};

const threeBlocked = (x, y, z) => {
    return (
        <Sphere name="blocked"
                position={new BABYLON.Vector3(x, y, z)}
                diameter={3.5}
        >
            <StandardMaterial diffuseColor={new BABYLON.Color3.FromHexString("#145b90")}/>
        </Sphere>
    )
};

const threeBuildingBase = (x, z, level, color) => {
    let cords = x.toString() + z.toString();

    if(level === 0) {
        return (
            <Container3D name={cords}>
                {threeBaseLevel(x, z, color)}
            </Container3D>
        )
    }
    else if(level === 1) {
        return (
            <Container3D name={cords}>
                {threeBaseLevel(x, z, color)}
                {threeFirstLevel(x, z)}
            </Container3D>
        )
    }
    else if(level === 2) {
        return (
            <Container3D name={cords}>
                {threeBaseLevel(x, z, color)}
                {threeFirstLevel(x, z)}
                {threeSecondLevel(x, z)}
            </Container3D>
        )
    }
    else {
        return (
            <Container3D name={cords}>
                {threeBaseLevel(x, z, color)}
                {threeFirstLevel(x, z)}
                {threeSecondLevel(x, z)}
                {threeThirdLevel(x, z)}
            </Container3D>
        )
    }
};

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

export const ThreeBuilding = (building) => {
    let input = new Building(building);
    let cords = input.x.toString() + input.y.toString();
    let xCord = input.x * 5;
    let zCord = input.y * 5;
    let color = "#416d33";
    let height = getHeight(input.level);

    if ((input.x%2 === 0 && input.y%2 === 0) || (input.x%2 === 1 && input.y%2 === 1)) {
        color = "#91c474"
    }
    if(!input.blocked) {
        return (
            threeBuildingBase(xCord, zCord, input.level, color)
        )
    }
    else {
        return (
            <Container3D name={cords}>
                {threeBuildingBase(xCord, zCord, input.level, color)}
                {threeBlocked(xCord, height, zCord)}
            </Container3D>
        )
    }
};