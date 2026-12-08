import { describe, expect, it, jest } from '@jest/globals';
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createDepartmentService } from '../src/services/department.service.js';
import { createDoctorService } from '../src/services/doctor.service.js';
import { contentUploadDirectories, removeContentFile } from '../src/utils/contentFiles.js';
import { createTokenPair } from '../src/utils/jwt.js';

const admin = {
  id: '42',
  name: 'Alex Morgan',
  email: 'alex@example.com',
  role: 'admin',
  status: 'active',
};

function createTestApp({ role = 'admin', departmentOverrides = {}, doctorOverrides = {} } = {}) {
  const department = {
    id: 1,
    department: 'Cardiology',
    is_active: 1,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
  };
  const doctor = {
    id: 2,
    department_id: 1,
    department: 'Cardiology',
    doctorname: 'Dr. Alex Morgan',
    degree: 'MBBS, MD',
    profile_image: null,
    is_active: 1,
    created_at: '2026-01-01T00:00:00.000Z',
    updated_at: '2026-01-01T00:00:00.000Z',
  };
  const departments = {
    create: jest.fn().mockResolvedValue(department),
    list: jest.fn().mockResolvedValue({
      rows: [department],
      meta: { page: 1, limit: 10, totalRecords: 1, totalPages: 1 },
    }),
    getById: jest.fn().mockResolvedValue(department),
    update: jest.fn().mockResolvedValue(department),
    delete: jest.fn().mockResolvedValue(undefined),
    ...departmentOverrides,
  };
  const doctors = {
    create: jest.fn().mockResolvedValue(doctor),
    list: jest.fn().mockResolvedValue({
      rows: [doctor],
      meta: { page: 1, limit: 10, totalRecords: 1, totalPages: 1 },
    }),
    getById: jest.fn().mockResolvedValue(doctor),
    update: jest.fn().mockResolvedValue(doctor),
    delete: jest.fn().mockResolvedValue(undefined),
    ...doctorOverrides,
  };
  const app = createApp({
    departments,
    doctors,
    userModel: { findById: jest.fn().mockResolvedValue({ ...admin, role }) },
    databasePool: {},
  });
  const { accessToken } = createTokenPair({ id: admin.id, role });
  return { app, departments, doctors, auth: `Bearer ${accessToken}` };
}

describe('department and doctor API routes', () => {
  it('serves active department and doctor lists publicly with pagination metadata', async () => {
    const { app, departments, doctors } = createTestApp();

    const departmentResponse = await request(app)
      .get('/api/v1/departments/public?page=1&limit=100');
    const doctorResponse = await request(app)
      .get('/api/v1/doctors/public?page=1&limit=100');

    expect(departmentResponse.status).toBe(200);
    expect(departmentResponse.body.data[0].department).toBe('Cardiology');
    expect(departmentResponse.body.meta).toEqual({
      page: 1, limit: 10, totalRecords: 1, totalPages: 1,
    });
    expect(departments.list).toHaveBeenCalledWith(
      { page: '1', limit: '100' },
      { publicOnly: true },
    );
    expect(doctorResponse.status).toBe(200);
    expect(doctorResponse.body.data[0].department).toBe('Cardiology');
    expect(doctors.list).toHaveBeenCalledWith(
      { page: '1', limit: '100' },
      { publicOnly: true },
    );
  });

  it('protects management routes and validates department changes', async () => {
    const { app, departments } = createTestApp();
    const denied = await request(app).get('/api/v1/departments');
    expect(denied.status).toBe(401);

    const forbiddenApp = createTestApp({ role: 'user' });
    const forbidden = await request(forbiddenApp.app)
      .post('/api/v1/departments')
      .set('Authorization', forbiddenApp.auth)
      .send({ department: 'Cardiology' });
    expect(forbidden.status).toBe(403);

    const created = await request(app)
      .post('/api/v1/departments')
      .set('Authorization', `Bearer ${createTokenPair({ id: admin.id, role: 'admin' }).accessToken}`)
      .send({ department: ' Cardiology ' });
    expect(created.status).toBe(201);
    expect(departments.create).toHaveBeenCalledWith({ department: 'Cardiology' });

    const invalid = await request(app)
      .post('/api/v1/departments')
      .set('Authorization', `Bearer ${createTokenPair({ id: admin.id, role: 'admin' }).accessToken}`)
      .send({ department: ' ' });
    expect(invalid.status).toBe(422);
    expect(departments.create).toHaveBeenCalledTimes(1);

    const updated = await request(app)
      .patch('/api/v1/departments/1')
      .set('Authorization', `Bearer ${createTokenPair({ id: admin.id, role: 'admin' }).accessToken}`)
      .send({ is_active: false });
    expect(updated.status).toBe(200);
    expect(departments.update).toHaveBeenCalledWith('1', { is_active: false });

    const deleted = await request(app)
      .delete('/api/v1/departments/1')
      .set('Authorization', `Bearer ${createTokenPair({ id: admin.id, role: 'admin' }).accessToken}`);
    expect(deleted.status).toBe(200);
    expect(departments.delete).toHaveBeenCalledWith('1');
  });

  it('accepts a validated doctor profile image and passes its upload to the service', async () => {
    const { app, doctors, auth } = createTestApp();
    let uploadedFile;
    try {
      const response = await request(app)
        .post('/api/v1/doctors')
        .set('Authorization', auth)
        .field('department_id', '1')
        .field('doctorname', 'Dr. Alex Morgan')
        .field('degree', 'MBBS, MD')
        .attach('profile_image', Buffer.from([0xff, 0xd8, 0xff, 0x00]), {
          filename: 'doctor.jpg',
          contentType: 'image/jpeg',
        });

      expect(response.status).toBe(201);
      expect(doctors.create).toHaveBeenCalledWith(
        expect.objectContaining({ department_id: '1', doctorname: 'Dr. Alex Morgan' }),
        expect.objectContaining({ mimetype: 'image/jpeg' }),
      );
      uploadedFile = doctors.create.mock.calls[0][1];
    } finally {
      if (uploadedFile) {
        await removeContentFile(`/uploads/doctors/${uploadedFile.filename}`, 'doctors');
      }
    }
  });

  it('rejects doctor submissions without a valid department ID', async () => {
    const { app, doctors, auth } = createTestApp();
    const response = await request(app)
      .post('/api/v1/doctors')
      .set('Authorization', auth)
      .send({ doctorname: 'Dr. Alex Morgan', degree: 'MBBS, MD' });
    expect(response.status).toBe(422);
    expect(doctors.create).not.toHaveBeenCalled();
  });

  it('accepts doctor status and department updates as multipart fields', async () => {
    const { app, doctors, auth } = createTestApp();
    const response = await request(app)
      .patch('/api/v1/doctors/2')
      .set('Authorization', auth)
      .field('department_id', '1')
      .field('doctorname', 'Dr. Alex Morgan')
      .field('degree', 'MBBS, MD')
      .field('is_active', 'false');

    expect(response.status).toBe(200);
    expect(doctors.update).toHaveBeenCalledWith(
      '2',
      expect.objectContaining({ department_id: '1', is_active: false }),
      undefined,
    );

    const deleted = await request(app)
      .delete('/api/v1/doctors/2')
      .set('Authorization', auth);
    expect(deleted.status).toBe(200);
    expect(doctors.delete).toHaveBeenCalledWith('2');
  });
});

describe('department and doctor services', () => {
  it('prevents assigning doctors to inactive departments', async () => {
    const model = {
      findActiveDepartment: jest.fn().mockResolvedValue(null),
      create: jest.fn(),
    };
    const service = createDoctorService({ pool: {}, model });

    await expect(service.create({
      department_id: '1',
      doctorname: 'Dr. Alex Morgan',
      degree: 'MBBS, MD',
    })).rejects.toMatchObject({ statusCode: 422 });
    expect(model.create).not.toHaveBeenCalled();
  });

  it('prevents moving a doctor to an inactive department', async () => {
    const model = {
      findById: jest.fn().mockResolvedValue({
        id: 2, department_id: 1, profile_image: null,
      }),
      findActiveDepartment: jest.fn().mockResolvedValue(null),
      update: jest.fn(),
    };
    const service = createDoctorService({ pool: {}, model });

    await expect(service.update('2', { department_id: '3' })).rejects.toMatchObject({
      statusCode: 422,
    });
    expect(model.update).not.toHaveBeenCalled();
  });

  it('deletes an existing doctor and removes its profile image', async () => {
    const filename = `${randomUUID()}.jpg`;
    const imagePath = path.join(contentUploadDirectories.doctors, filename);
    await fs.writeFile(imagePath, Buffer.from('profile image'));
    const model = {
      findById: jest.fn().mockResolvedValue({
        id: 2,
        profile_image: `/uploads/doctors/${filename}`,
      }),
      delete: jest.fn().mockResolvedValue(undefined),
    };
    const service = createDoctorService({ pool: {}, model });

    try {
      await expect(service.delete('2')).resolves.toBeUndefined();
      expect(model.delete).toHaveBeenCalledWith({}, '2');
      await expect(fs.access(imagePath)).rejects.toMatchObject({ code: 'ENOENT' });
    } finally {
      await fs.rm(imagePath, { force: true });
    }
  });

  it('prevents deleting a department that still has assigned doctors', async () => {
    const model = {
      findById: jest.fn().mockResolvedValue({ id: 1, department: 'Cardiology' }),
      delete: jest.fn().mockRejectedValue({ code: 'ER_ROW_IS_REFERENCED_2' }),
    };
    const service = createDepartmentService({ pool: {}, model });

    await expect(service.delete('1')).rejects.toMatchObject({ statusCode: 409 });
  });
});
