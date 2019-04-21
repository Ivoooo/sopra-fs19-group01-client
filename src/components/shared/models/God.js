/**
 * God model
 */
class God {
    constructor(data = {}) {
        this.name = null;
        this.skills = null;
        this.portrait = null;
        this.skillImage = null;

        Object.assign(this, data);
    }
}
export default God;