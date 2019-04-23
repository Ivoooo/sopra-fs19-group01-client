/**
 * User model
 */
class Game {
    constructor(data = {}) {
        this.id = null;
        this.ownerToken = null;
        this.gameType = null;
        this.challengedUserId = null;
        this.players = null;
        this.currentPlayer = null;
        this.status = null;
        this.actionHistory = null;
        this.field = null;



        Object.assign(this, data);
    }
}
export default Game;
