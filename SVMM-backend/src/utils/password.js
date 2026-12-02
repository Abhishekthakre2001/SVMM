import bcrypt from 'bcrypt';
import { environment } from '../config/environment.js';

export function hashPassword(password) {
  return bcrypt.hash(password, environment.bcryptSaltRounds);
}

export function comparePassword(password, hash) {
  return bcrypt.compare(password, hash);
}
