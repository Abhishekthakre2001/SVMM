import { userService } from '../services/user.service.js';
import { messages } from '../constants/messages.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export function createUserController(service = userService) {
  return {
    list: asyncHandler(async (req, res) => {
      const { users, meta } = await service.list(req.query);
      return sendSuccess(res, 200, messages.usersLoaded, users, meta);
    }),

    get: asyncHandler(async (req, res) => {
      const user = await service.getById(req.params.id);
      return sendSuccess(res, 200, messages.userLoaded, user);
    }),

    update: asyncHandler(async (req, res) => {
      const user = await service.update(req.params.id, req.body, req.user.id);
      return sendSuccess(res, 200, messages.userUpdated, user);
    }),

    deactivate: asyncHandler(async (req, res) => {
      await service.deactivate(req.params.id, req.user.id);
      return sendSuccess(res, 200, messages.userDeactivated);
    }),
  };
}

export const userController = createUserController();
