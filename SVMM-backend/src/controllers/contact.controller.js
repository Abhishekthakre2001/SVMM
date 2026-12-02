import { contactService } from '../services/contact.service.js';
import { messages } from '../constants/messages.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export function createContactController(service = contactService) {
  return {
    create: asyncHandler(async (req, res) => {
      const contact = await service.create(req.body);
      return sendSuccess(res, 201, messages.contactSubmitted, contact);
    }),

    list: asyncHandler(async (req, res) => {
      const { contacts, meta } = await service.list(req.query);
      return sendSuccess(res, 200, messages.contactsLoaded, contacts, meta);
    }),

    update: asyncHandler(async (req, res) => {
      const contact = await service.update(req.params.id, req.body);
      return sendSuccess(res, 200, messages.contactUpdated, contact);
    }),
  };
}

export const contactController = createContactController();
