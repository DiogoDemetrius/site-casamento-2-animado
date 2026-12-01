import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { UserModel } from '../models/user.model.js';
import { AppError } from '../utils/AppError.js';

const SALT_ROUNDS = 12;
// Hash fixo usado quando o e-mail não existe, para o tempo de resposta não revelar quais e-mails são válidos.
const DUMMY_HASH = bcrypt.hashSync('senha-invalida-para-comparacao', SALT_ROUNDS);

export function hashPassword(password) {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export function signToken(user) {
  return jwt.sign({ sub: String(user.id), email: user.email }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
    algorithm: 'HS256',
  });
}

export function verifyToken(token) {
  return jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] });
}

export const AuthService = {
  async login(email, password) {
    const user = await UserModel.findByEmail(email);
    const valid = await bcrypt.compare(password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !valid) throw AppError.unauthorized('E-mail ou senha incorretos');

    const token = signToken(user);
    const { exp } = jwt.decode(token);
    return {
      token,
      expiresAt: new Date(exp * 1000).toISOString(),
      user: { id: user.id, name: user.name, email: user.email },
    };
  },

  async getProfile(userId) {
    const user = await UserModel.findById(userId);
    if (!user) throw AppError.unauthorized('Usuário não encontrado');
    return user;
  },

  async changePassword(userId, currentPassword, newPassword) {
    const currentHash = await UserModel.findPasswordHash(userId);
    if (!currentHash || !(await bcrypt.compare(currentPassword, currentHash))) {
      throw AppError.badRequest('Senha atual incorreta');
    }
    await UserModel.updatePassword(userId, await hashPassword(newPassword));
  },
};
