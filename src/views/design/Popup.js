import React from 'react'
import Popup from 'reactjs-popup'

export const ChallengeBaseGame =  () => (
    <Popup trigger={<button> Challenge base game</button>} position="right center">
        <div>Popup content here !!</div>
    </Popup>
);

export const ChallengeGodGame =  () => (
    <Popup trigger={<button> Challenge god game</button>} position="right center">
        <div>Popup content here !!</div>
    </Popup>
);