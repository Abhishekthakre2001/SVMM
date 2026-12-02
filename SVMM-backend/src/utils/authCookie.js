import { environment } from '../config/environment.js';

const cookieOptions = {
  httpOnly: environment.refreshCookie.httpOnly,
  secure: environment.refreshCookie.secure,
  sameSite: environment.refreshCookie.sameSite,
  path: environment.refreshCookie.path,
};

export function setRefreshCookie(res, token) {
  res.cookie(environment.refreshCookie.name, token, {
    ...cookieOptions,
    maxAge: environment.refreshCookie.maxAge,
  });
}

export function clearRefreshCookie(res) {
  res.clearCookie(environment.refreshCookie.name, cookieOptions);
}
