/**
 * User model
 */
class User {
  constructor(data = {}) {
    this.id = null;
    this.name = null;
    this.username = null;
    this.password = null;
    this.token = null;
    this.status = null;
    this.creationDate = null;
    this.birthdayDate = null;
    this.links = null;
    this.challengedInGame = null;



    Object.assign(this, data);
  }
}
export default User;
