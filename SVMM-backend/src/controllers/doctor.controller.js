import { doctorService } from '../services/doctor.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export function createDoctorController(service = doctorService) {
  return {
    create: asyncHandler(async (req, res) => sendSuccess(
      res, 201, 'Doctor created successfully', await service.create(req.body, req.file),
    )),
    list: asyncHandler(async (req, res) => {
      const { rows, meta } = await service.list(req.query);
      return sendSuccess(res, 200, 'Doctors fetched successfully', rows, meta);
    }),
    listPublic: asyncHandler(async (req, res) => {
      const { rows, meta } = await service.list(req.query, { publicOnly: true });
      return sendSuccess(res, 200, 'Doctors fetched successfully', rows, meta);
    }),
    getById: asyncHandler(async (req, res) => sendSuccess(
      res, 200, 'Doctor fetched successfully', await service.getById(req.params.id),
    )),
    update: asyncHandler(async (req, res) => sendSuccess(
      res, 200, 'Doctor updated successfully',
      await service.update(req.params.id, req.body, req.file),
    )),
    delete: asyncHandler(async (req, res) => {
      await service.delete(req.params.id);
      return sendSuccess(res, 200, 'Doctor deleted successfully');
    }),
  };
}

export const doctorController = createDoctorController();
