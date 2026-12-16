import { authService } from '../services/auth.service.js';
import { messages } from '../constants/messages.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';
import { environment } from '../config/environment.js';
import { logger } from '../config/logger.js';
import { clearRefreshCookie, setRefreshCookie } from '../utils/authCookie.js';

export function createAuthController(service = authService) {
  const sendSession = (res, statusCode, message, session) => {
    setRefreshCookie(res, session.refreshToken);
    return sendSuccess(res, statusCode, message, {
      user: session.user,
      accessToken: session.accessToken,
    });
  };

  return {
    register: asyncHandler(async (req, res) => {
      const data = await service.register(req.body);
      return sendSession(res, 201, messages.registered, data);
    }),

    login: asyncHandler(async (req, res) => {
      const data = await service.login(req.body);
      return sendSession(res, 200, messages.loggedIn, data);
    }),

    refresh: asyncHandler(async (req, res) => {
      const token = req.cookies?.[environment.refreshCookie.name];
      logger.info('Refresh request received', {
        cookieReceived: Boolean(token),
        origin: req.get('origin') ?? null,
        hostname: req.hostname,
      });
      const data = await service.refresh(token);
      return sendSession(res, 200, messages.tokenRefreshed, data);
    }),

    logout: asyncHandler(async (req, res) => {
      await service.logout(req.cookies?.[environment.refreshCookie.name]);
      clearRefreshCookie(res);
      return sendSuccess(res, 200, messages.loggedOut);
    }),

    profile: asyncHandler(async (req, res) => {
      const data = await service.profile(req.user.id);
      return sendSuccess(res, 200, messages.profileLoaded, data);
    }),

    changePassword: asyncHandler(async (req, res) => {
      await service.changePassword(req.user.id, req.body);
      clearRefreshCookie(res);
      return sendSuccess(res, 200, messages.passwordChanged);
    }),
  };
}

export const authController = createAuthController();
