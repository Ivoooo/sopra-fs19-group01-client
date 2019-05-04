/**
 * Building model
 */
class Building {
    constructor(data = {}) {
        this.id = null;
        this.level = null;
        this.blocked = null;
        this.x = null;
        this.y = null;

        Object.assign(this, data);
    }
}
export default Building;