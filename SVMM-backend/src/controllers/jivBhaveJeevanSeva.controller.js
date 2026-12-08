import { jivBhaveJeevanSevaService } from '../services/jivBhaveJeevanSeva.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export function createJivBhaveJeevanSevaController(
  service = jivBhaveJeevanSevaService,
) {
  return {
    create: asyncHandler(async (req, res) => {
      const submission = await service.create(req.body);

      return sendSuccess(
        res,
        201,
        'Jiv Bhave Jeevan Seva submission received successfully',
        submission,
      );
    }),

    list: asyncHandler(async (req, res) => {
      const { submissions, meta } = await service.list(req.query);

      return sendSuccess(
        res,
        200,
        'Jiv Bhave Jeevan Seva submissions loaded successfully',
        submissions,
        meta,
      );
    }),

    update: asyncHandler(async (req, res) => {
      const submission = await service.update(
        req.params.id,
        req.body,
      );

      return sendSuccess(
        res,
        200,
        'Jiv Bhave Jeevan Seva submission updated successfully',
        submission,
      );
    }),
  };
}

export const jivBhaveJeevanSevaController =
  createJivBhaveJeevanSevaController();