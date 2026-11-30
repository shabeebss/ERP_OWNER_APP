import { z } from 'zod';
import { asRecord, isRecord, pickString } from './common';
import type { AuthUser } from '@/store/authStore';

export interface AuthTokensNormalized {
  accessToken: string;
  refreshToken: string | null;
  user: AuthUser;
}

const AuthTokenShape = z
  .object({
    access: z.string().optional(),
    access_token: z.string().optional(),
    accessToken: z.string().optional(),
    token: z.union([z.string(), z.record(z.unknown())]).optional(),
  })
  .passthrough();

export function normalizeAuthTokens(raw: unknown): AuthTokensNormalized {
  const rec = asRecord(raw);
  AuthTokenShape.safeParse(rec);

  // PyERP returns { token: { access, refresh }, user: { id, username, role: { id, name } } }
  const tokenObj = isRecord(rec.token)
    ? rec.token
    : isRecord(rec.tokens)
      ? rec.tokens
      : rec;

  const accessToken =
    pickString(tokenObj, ['access', 'access_token', 'accessToken', 'token', 'jwtToken', 'jwt']) ||
    pickString(rec, ['access', 'access_token', 'accessToken', 'token', 'jwtToken', 'jwt', 'authToken']);

  const refreshTokenRaw =
    pickString(tokenObj, ['refresh', 'refresh_token', 'refreshToken']) ||
    pickString(rec, ['refresh', 'refresh_token', 'refreshToken']);

  const userObj = isRecord(rec.user)
    ? rec.user
    : isRecord(rec.User)
      ? rec.User
      : isRecord(rec.profile)
        ? rec.profile
        : rec;

  const roleValue = isRecord(userObj.role)
    ? pickString(userObj.role, ['name', 'title'], 'Owner')
    : pickString(userObj, ['role', 'user_role', 'userRole', 'designation'], 'Owner / Admin');

  const user: AuthUser = {
    id: pickString(userObj, ['id', 'user_id', 'userId', 'ownerId'], 'owner-1'),
    name: pickString(
      userObj,
      ['full_name', 'fullName', 'name', 'display_name', 'displayName', 'username', 'userName'],
      'Owner'
    ),
    username: pickString(userObj, ['username', 'userName', 'email'], 'owner'),
    email: pickString(userObj, ['email', 'email_address', 'emailAddress'], ''),
    role: roleValue,
  };

  return {
    accessToken,
    refreshToken: refreshTokenRaw || null,
    user,
  };
}
