import { ObjectId } from 'mongodb';

export default class User {
  constructor({ _id = new ObjectId(), email, password, name }) {
    this._id = _id;
    this.email = email;
    this.password = password;
    this.name = name;
  }
}
