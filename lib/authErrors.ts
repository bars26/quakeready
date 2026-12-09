import type { Key } from '@/lib/i18n';

export function authErrorKey(err: { code?: string; status?: number } | null | undefined): Key {
  if (!err) return 'errGeneric';
  if (err.status === 0) return 'errNetwork';
  switch (err.code) {
    case 'INVALID_EMAIL_OR_PASSWORD': return 'errBadLogin';
    case 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL': return 'errExists';
    case 'PASSWORD_TOO_SHORT': return 'errShort';
    case 'EMAIL_NOT_VERIFIED': return 'errVerify';
    default: return 'errGeneric';
  }
}
