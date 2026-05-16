import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User, type IUser } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import type { JwtPayload, UserRole } from '../types/index.js';
import type { LoginInput, RegisterInput } from '../validators/auth.validator.js';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
}

function toPublicUser(user: IUser): PublicUser {
  return {
    id: user.id as string,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

function signToken(user: IUser): string {
  const payload: JwtPayload = { sub: user.id as string, role: user.role };
  const options: SignOptions = { expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'] };
  return jwt.sign(payload, env.JWT_SECRET, options);
}

export const authService = {
  async register(input: RegisterInput): Promise<{ user: PublicUser; token: string }> {
    const existing = await User.findOne({ email: input.email });
    if (existing) {
      throw ApiError.conflict('An account with this email already exists');
    }
    const user = await User.create({
      name: input.name,
      email: input.email,
      password: input.password,
      role: input.role ?? undefined,
    });
    return { user: toPublicUser(user), token: signToken(user) };
  },

  async login(input: LoginInput): Promise<{ user: PublicUser; token: string }> {
    const user = await User.findOne({ email: input.email }).select('+password');
    if (!user) {
      throw ApiError.unauthorized('Invalid email or password');
    }
    const valid = await user.comparePassword(input.password);
    if (!valid) {
      throw ApiError.unauthorized('Invalid email or password');
    }
    return { user: toPublicUser(user), token: signToken(user) };
  },

  async getProfile(userId: string): Promise<PublicUser> {
    const user = await User.findById(userId);
    if (!user) {
      throw ApiError.notFound('User not found');
    }
    return toPublicUser(user);
  },
};
