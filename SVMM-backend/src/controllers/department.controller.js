import { departmentService } from '../services/department.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/response.js';

export function createDepartmentController(service = departmentService) {
  return {
    create: asyncHandler(async (req, res) => sendSuccess(
      res, 201, 'Department created successfully', await service.create(req.body),
    )),
    list: asyncHandler(async (req, res) => {
      const { rows, meta } = await service.list(req.query);
      return sendSuccess(res, 200, 'Departments fetched successfully', rows, meta);
    }),
    listPublic: asyncHandler(async (req, res) => {
      const { rows, meta } = await service.list(req.query, { publicOnly: true });
      return sendSuccess(res, 200, 'Departments fetched successfully', rows, meta);
    }),
    getById: asyncHandler(async (req, res) => sendSuccess(
      res, 200, 'Department fetched successfully', await service.getById(req.params.id),
    )),
    update: asyncHandler(async (req, res) => sendSuccess(
      res, 200, 'Department updated successfully',
      await service.update(req.params.id, req.body),
    )),
    delete: asyncHandler(async (req, res) => {
      await service.delete(req.params.id);
      return sendSuccess(res, 200, 'Department deleted successfully');
    }),
  };
}

export const departmentController = createDepartmentController();
