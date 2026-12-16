import { describe, expect, it, jest } from '@jest/globals';
import fs from 'node:fs/promises';
import path from 'node:path';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { ApiError } from '../src/utils/ApiError.js';
import { cleanupUploadedGalleryFile, galleryUploadDirectory } from '../src/utils/galleryFiles.js';
import { cleanupUploadedMagazineFile, magazineUploadDirectory } from '../src/utils/magazineFiles.js';
import { removeContentFile } from '../src/utils/contentFiles.js';
import { removeFinancialReportFile } from '../src/utils/financialReportFiles.js';
import { createTokenPair } from '../src/utils/jwt.js';
import { environment } from '../src/config/environment.js';

const user = {
  id: '42',
  name: 'Alex Morgan',
  email: 'alex@example.com',
  phone: null,
  role: 'admin',
  status: 'active',
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
};

function createTestApp({
  role = 'admin',
  authOverrides = {},
  userOverrides = {},
  contactOverrides = {},
  galleryOverrides = {},
  videoGalleryOverrides = {},
  magazineOverrides = {},
  newsOverrides = {},
  eventOverrides = {},
  bulletinOverrides = {},
  financialReportOverrides = {},
} = {}) {
  const auth = {
    register: jest.fn().mockResolvedValue({
      user,
      accessToken: 'access',
      refreshToken: 'register-refresh',
      refreshTokenId: 1,
      familyId: '00000000-0000-4000-8000-000000000001',
    }),
    login: jest.fn().mockResolvedValue({
      user,
      accessToken: 'access',
      refreshToken: 'login-refresh',
      refreshTokenId: 2,
      familyId: '00000000-0000-4000-8000-000000000002',
    }),
    refresh: jest.fn().mockResolvedValue({
      user,
      accessToken: 'new-access',
      refreshToken: 'rotated-refresh',
    }),
    logout: jest.fn().mockResolvedValue(undefined),
    profile: jest.fn().mockResolvedValue(user),
    changePassword: jest.fn().mockResolvedValue(undefined),
    ...authOverrides,
  };
  const users = {
    list: jest.fn().mockResolvedValue({
      users: [user],
      meta: { page: 1, limit: 10, totalRecords: 1, totalPages: 1 },
    }),
    getById: jest.fn().mockResolvedValue(user),
    update: jest.fn().mockResolvedValue(user),
    deactivate: jest.fn().mockResolvedValue(undefined),
    ...userOverrides,
  };
  const contacts = {
    create: jest.fn().mockResolvedValue({ id: 8, name: 'Jamie Lee', status: 'open' }),
    list: jest.fn().mockImplementation(async ({ page, limit }) => ({
      contacts: [{ id: 8, name: 'Jamie Lee', status: 'open', remark: null }],
      meta: { page: Number(page), limit: Number(limit), totalRecords: 1, totalPages: 1 },
    })),
    update: jest.fn().mockResolvedValue({ id: 8, status: 'resolved', remark: 'Called back' }),
    ...contactOverrides,
  };
  const gallery = {
    listCategories: jest.fn().mockImplementation(async ({ page, limit }) => ({
      categories: [{ id: 2, name: 'Landscape' }],
      meta: {
        page: Number(page ?? 1),
        limit: Number(limit ?? 10),
        totalRecords: 1,
        totalPages: 1,
      },
    })),
    getCategory: jest.fn().mockResolvedValue({ id: 2, name: 'Landscape' }),
    createCategory: jest.fn().mockResolvedValue({ id: 2, name: 'Landscape' }),
    updateCategory: jest.fn().mockResolvedValue({ id: 2, name: 'Landscape' }),
    deleteCategory: jest.fn().mockResolvedValue(undefined),
    listImages: jest.fn().mockImplementation(async (query) => ({
      images: [{
        id: 9, category_id: 2, category_name: 'Landscape', ititle: 'Blue sky',
        image: '/uploads/gallery/blue.jpg',
      }],
      meta: {
        page: Number(query.page ?? 1),
        limit: Number(query.limit ?? 10),
        totalRecords: 1,
        totalPages: 1,
      },
    })),
    getImage: jest.fn().mockResolvedValue({
      id: 9, category_id: 2, category_name: 'Landscape', ititle: 'Blue sky',
      image: '/uploads/gallery/blue.jpg',
    }),
    createImage: jest.fn().mockResolvedValue({ id: 9, category_id: 2 }),
    updateImage: jest.fn().mockResolvedValue({ id: 9, category_id: 2 }),
    deleteImage: jest.fn().mockResolvedValue(undefined),
    ...galleryOverrides,
  };
  const videoGallery = {
    list: jest.fn().mockImplementation(async ({ page, limit }) => ({
      videos: [{
        id: 12,
        category_id: 2,
        category_name: 'Landscape',
        title: 'Health camp',
        description: 'Community services',
        embed_url: 'https://www.youtube-nocookie.com/embed/abcdefghijk',
      }],
      meta: {
        page: Number(page ?? 1),
        limit: Number(limit ?? 10),
        totalRecords: 1,
        totalPages: 1,
      },
    })),
    getById: jest.fn().mockResolvedValue({
      id: 12,
      category_id: 2,
      category_name: 'Landscape',
      title: 'Health camp',
      description: 'Community services',
      embed_url: 'https://www.youtube-nocookie.com/embed/abcdefghijk',
    }),
    create: jest.fn().mockResolvedValue({
      id: 12,
      title: 'Health camp',
      embed_url: 'https://www.youtube-nocookie.com/embed/abcdefghijk',
    }),
    update: jest.fn().mockResolvedValue({
      id: 12,
      title: 'Health camp',
      embed_url: 'https://www.youtube-nocookie.com/embed/abcdefghijk',
    }),
    delete: jest.fn().mockResolvedValue(undefined),
    ...videoGalleryOverrides,
  };
  const magazines = {
    create: jest.fn().mockResolvedValue({
      id: 21,
      magazine_name: 'Annual Review',
      pdf_file_url: '/uploads/magazines/annual-review.pdf',
    }),
    list: jest.fn().mockResolvedValue({
      magazines: [{
        id: 21,
        magazine_name: 'Annual Review',
        pdf_file_url: '/uploads/magazines/annual-review.pdf',
      }],
      meta: { page: 1, limit: 10, totalRecords: 1, totalPages: 1 },
    }),
    getById: jest.fn().mockResolvedValue({
      id: 21,
      magazine_name: 'Annual Review',
      pdf_file_url: '/uploads/magazines/annual-review.pdf',
    }),
    update: jest.fn().mockResolvedValue({
      id: 21,
      magazine_name: 'Annual Review updated',
      pdf_file_url: '/uploads/magazines/annual-review.pdf',
    }),
    delete: jest.fn().mockResolvedValue(true),
    ...magazineOverrides,
  };
  const news = {
    list: jest.fn().mockImplementation(async ({ page, limit }) => ({
      items: [{
        id: 31, title: 'Health camp', description: 'Community news',
        date: '2026-11-01', images: ['/uploads/news/news.jpg'],
      }],
      meta: {
        page: Number(page ?? 1), limit: Number(limit ?? 10), totalRecords: 1, totalPages: 1,
      },
    })),
    getById: jest.fn().mockResolvedValue({
      id: 31, title: 'Health camp', description: 'Community news',
      date: '2026-11-01', images: ['/uploads/news/news.jpg'],
    }),
    create: jest.fn().mockImplementation(async (fields) => ({
      id: 31, ...fields,
    })),
    update: jest.fn().mockResolvedValue({ id: 31, title: 'Updated news' }),
    delete: jest.fn().mockResolvedValue(undefined),
    ...newsOverrides,
  };
  const events = {
    list: jest.fn().mockImplementation(async ({ page, limit }) => ({
      items: [{
        id: 32, title: 'Health camp', description: 'Community event',
        date: '2026-11-02', images: ['/uploads/events/event.jpg'],
      }],
      meta: {
        page: Number(page ?? 1), limit: Number(limit ?? 10), totalRecords: 1, totalPages: 1,
      },
    })),
    getById: jest.fn().mockResolvedValue({
      id: 32, title: 'Health camp', description: 'Community event',
      date: '2026-11-02', images: ['/uploads/events/event.jpg'],
    }),
    create: jest.fn().mockImplementation(async (fields) => ({
      id: 32, ...fields,
    })),
    update: jest.fn().mockResolvedValue({ id: 32, title: 'Updated event' }),
    delete: jest.fn().mockResolvedValue(undefined),
    ...eventOverrides,
  };
  const bulletins = {
    list: jest.fn().mockImplementation(async ({ page, limit }) => ({
      bulletins: [{
        id: 33, title: 'Hospital bulletin', description: 'Latest updates',
        pdf_file_url: '/uploads/bulletins/bulletin.pdf',
      }],
      meta: {
        page: Number(page ?? 1), limit: Number(limit ?? 10), totalRecords: 1, totalPages: 1,
      },
    })),
    getById: jest.fn().mockResolvedValue({
      id: 33, title: 'Hospital bulletin', description: 'Latest updates',
      pdf_file_url: '/uploads/bulletins/bulletin.pdf',
    }),
    create: jest.fn().mockImplementation(async (fields) => ({
      id: 33, ...fields,
    })),
    update: jest.fn().mockResolvedValue({ id: 33, title: 'Updated bulletin' }),
    delete: jest.fn().mockResolvedValue(undefined),
    ...bulletinOverrides,
  };
  const financialReports = {
    list: jest.fn().mockImplementation(async ({ report_type: reportType, page, limit }) => ({
      reports: [{
        id: 41,
        report_type: reportType ?? 'audit',
        title: 'Audit Report FY 2025-26',
        file_url: '/uploads/financial-reports/audit.pdf',
      }],
      meta: {
        page: Number(page ?? 1), limit: Number(limit ?? 10), totalRecords: 1, totalPages: 1,
      },
    })),
    getById: jest.fn().mockResolvedValue({
      id: 41,
      report_type: 'audit',
      title: 'Audit Report FY 2025-26',
      file_url: '/uploads/financial-reports/audit.pdf',
    }),
    create: jest.fn().mockImplementation(async (fields, file) => ({
      id: 41,
      report_type: fields.report_type,
      title: fields.title,
      file_url: `/uploads/financial-reports/${file.filename}`,
    })),
    update: jest.fn().mockResolvedValue({ id: 41, title: 'Updated report' }),
    delete: jest.fn().mockResolvedValue(true),
    ...financialReportOverrides,
  };
  const app = createApp({
    auth,
    users,
    contacts,
    gallery,
    videoGallery,
    magazines,
    news,
    events,
    bulletins,
    financialReports,
    userModel: { findById: jest.fn().mockResolvedValue({ ...user, role }) },
    databasePool: {},
  });
  return {
    app, auth, users, contacts, gallery, videoGallery, magazines, news, events, bulletins,
    financialReports,
  };
}

const authHeader = (role = 'admin') => {
  const { accessToken } = createTokenPair({ id: user.id, role });
  return `Bearer ${accessToken}`;
};

describe('API', () => {
  it('serves health status and interactive OpenAPI documentation', async () => {
    const { app } = createTestApp();
    const health = await request(app).get('/health');
    const docs = await request(app).get('/api-docs/');

    expect(health.status).toBe(200);
    expect(health.body.data.status).toBe('ok');
    expect(docs.status).toBe(200);
    expect(docs.headers['content-type']).toContain('text/html');
  });

  it('allows credentialed preflight requests from configured frontend origins', async () => {
    const { app } = createTestApp();
    const response = await request(app)
      .options('/api/v1/auth/refresh-token')
      .set('Origin', 'http://localhost:3000')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type');

    expect(response.status).toBe(204);
    expect(response.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    expect(response.headers['access-control-allow-credentials']).toBe('true');
    expect(response.headers['access-control-allow-methods']).toContain('POST');
  });

  it('does not allow credentialed preflight requests from an unlisted origin', async () => {
    const { app } = createTestApp();
    const response = await request(app)
      .options('/api/v1/auth/refresh-token')
      .set('Origin', 'https://untrusted.example')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type');

    expect(response.status).toBe(403);
    expect(response.headers['access-control-allow-origin']).toBeUndefined();
    expect(response.headers['access-control-allow-credentials']).toBeUndefined();
  });

  it('registers users with a standardized response and never leaks password hashes', async () => {
    const { app, auth } = createTestApp();
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: user.name,
        email: user.email,
        password: 'Strong!Password123',
      });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      success: true,
      message: 'User registered successfully',
      data: { user },
      meta: null,
    });
    expect(response.body.data.user.password).toBeUndefined();
    expect(response.body.data.refreshToken).toBeUndefined();
    expect(response.headers['set-cookie'][0]).toContain('HttpOnly');
    expect(response.headers['set-cookie'][0]).toContain(
      `SameSite=${environment.refreshCookie.sameSite[0].toUpperCase()}${environment.refreshCookie.sameSite.slice(1)}`,
    );
    expect(response.headers['set-cookie'][0]).toContain('Path=/api/v1/auth');
    expect(response.headers['set-cookie'][0]).toContain('Max-Age=604800');
    expect(response.headers['set-cookie'][0]).not.toContain('Domain=');
    expect(auth.register).toHaveBeenCalledTimes(1);
  });

  it('sets the refresh cookie on login without returning it in JSON', async () => {
    const { app } = createTestApp();
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: user.email, password: 'Strong!Password123' });

    expect(response.status).toBe(200);
    expect(response.body.data.refreshToken).toBeUndefined();
    expect(response.headers['set-cookie'][0]).toContain('svmm_refresh=login-refresh');
    expect(response.headers['set-cookie'][0]).toContain('HttpOnly');
    expect(response.headers['set-cookie'][0]).toContain('Path=/api/v1/auth');
  });

  it('rotates a refresh token from a trusted-origin HttpOnly cookie', async () => {
    const { app, auth } = createTestApp();
    const response = await request(app)
      .post('/api/v1/auth/refresh-token')
      .set('Origin', 'http://localhost:3000')
      .set('Cookie', 'svmm_refresh=old-refresh')
      .send({});

    expect(response.status).toBe(200);
    expect(auth.refresh).toHaveBeenCalledWith('old-refresh');
    expect(response.body.data.accessToken).toBe('new-access');
    expect(response.body.data.refreshToken).toBeUndefined();
    expect(response.headers['set-cookie'][0]).toContain('rotated-refresh');
    expect(response.headers['set-cookie'][0]).toContain('HttpOnly');
  });

  it('rejects refresh requests without a trusted origin', async () => {
    const { app, auth } = createTestApp();
    const response = await request(app)
      .post('/api/v1/auth/refresh-token')
      .set('Cookie', 'svmm_refresh=old-refresh')
      .send({});

    expect(response.status).toBe(403);
    expect(auth.refresh).not.toHaveBeenCalled();
  });

  it('passes a missing refresh cookie to the service for a safe 401 response', async () => {
    const refresh = jest.fn().mockRejectedValue(
      new ApiError(401, 'Invalid or expired refresh token'),
    );
    const { app } = createTestApp({ authOverrides: { refresh } });
    const response = await request(app)
      .post('/api/v1/auth/refresh-token')
      .set('Origin', 'http://localhost:3000')
      .send({});

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Invalid or expired refresh token');
    expect(refresh).toHaveBeenCalledWith(undefined);
  });

  it('revokes the refresh cookie on logout', async () => {
    const { app, auth } = createTestApp();
    const response = await request(app)
      .post('/api/v1/auth/logout')
      .set('Origin', 'http://localhost:3000')
      .set('Cookie', 'svmm_refresh=old-refresh')
      .send({});

    expect(response.status).toBe(200);
    expect(auth.logout).toHaveBeenCalledWith('old-refresh');
    expect(response.headers['set-cookie'][0]).toContain('svmm_refresh=;');
    expect(response.headers['set-cookie'][0]).toContain('HttpOnly');
    expect(response.headers['set-cookie'][0]).toContain('Path=/api/v1/auth');
    expect(response.headers['set-cookie'][0]).toContain(
      `SameSite=${environment.refreshCookie.sameSite[0].toUpperCase()}${environment.refreshCookie.sameSite.slice(1)}`,
    );
  });

  it('keeps password-recovery endpoints unavailable', async () => {
    const { app } = createTestApp();
    const paths = [
      '/api/v1/auth/forgot-password',
      '/api/v1/auth/reset-password',
    ];

    for (const path of paths) {
      const response = await request(app).post(path).send({});
      expect(response.status).toBe(404);
    }
  });

  it('returns a conflict response for duplicate registration', async () => {
    const { app } = createTestApp({
      authOverrides: {
        register: jest.fn().mockRejectedValue(new ApiError(409, 'An account with this email already exists')),
      },
    });
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: user.name, email: user.email, password: 'Strong!Password123' });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      success: false,
      message: 'An account with this email already exists',
      errors: [],
    });
  });

  it('rejects weak passwords before calling the registration service', async () => {
    const { app, auth } = createTestApp();
    const response = await request(app)
      .post('/api/v1/auth/register')
      .send({ name: user.name, email: user.email, password: 'weak' });

    expect(response.status).toBe(422);
    expect(response.body.success).toBe(false);
    expect(response.body.errors).toEqual(expect.arrayContaining([
      expect.objectContaining({ field: 'password' }),
    ]));
    expect(auth.register).not.toHaveBeenCalled();
  });

  it('uses the same unauthorized response for invalid credentials', async () => {
    const { app } = createTestApp({
      authOverrides: {
        login: jest.fn().mockRejectedValue(new ApiError(401, 'Invalid email or password')),
      },
    });
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: user.email, password: 'Wrong!Password123' });

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Invalid email or password');
  });

  it('rejects protected requests without a valid access token', async () => {
    const { app } = createTestApp();
    const response = await request(app).get('/api/v1/auth/profile')
      .set('Authorization', 'Bearer invalid-token');
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  it('enforces administrator access for user management', async () => {
    const { app } = createTestApp({ role: 'user' });
    const response = await request(app).get('/api/v1/users')
      .set('Authorization', authHeader('user'));
    expect(response.status).toBe(403);
    expect(response.body.message).toBe('You do not have permission to access this resource');
  });

  it('returns pagination metadata for the admin user listing', async () => {
    const { app, users } = createTestApp();
    const response = await request(app).get('/api/v1/users?page=1&limit=10&sortBy=email')
      .set('Authorization', authHeader());

    expect(response.status).toBe(200);
    expect(response.body.meta).toEqual({
      page: 1,
      limit: 10,
      totalRecords: 1,
      totalPages: 1,
    });

    expect(users.list).toHaveBeenCalledWith(expect.objectContaining({ sortBy: 'email' }));
  });

  it('accepts a valid public contact inquiry and rejects invalid submissions', async () => {
    const { app, contacts } = createTestApp();
    const validResponse = await request(app)
      .post('/api/v1/contacts')
      .send({
        name: 'Jamie Lee',
        email: 'jamie@example.com',
        phone: '+919876543210',
        message: 'Please contact me about an appointment.',
      });

    expect(validResponse.status).toBe(201);
    expect(validResponse.body.data.status).toBe('open');
    expect(contacts.create).toHaveBeenCalledWith(expect.objectContaining({
      name: 'Jamie Lee',
      email: 'jamie@example.com',
      phone: '+919876543210',
    }));

    const invalidResponse = await request(app)
      .post('/api/v1/contacts')
      .send({ name: 'J', email: 'not-an-email', phone: '12', message: 'short' });
    expect(invalidResponse.status).toBe(422);
    expect(invalidResponse.body.errors.map(({ field }) => field)).toEqual(
      expect.arrayContaining(['name', 'email', 'phone', 'message']),
    );
    expect(contacts.create).toHaveBeenCalledTimes(1);
  });

  it('protects contact management and returns filtered pagination data to admins', async () => {
    const { app, contacts } = createTestApp();
    const denied = await request(app).get('/api/v1/contacts');
    expect(denied.status).toBe(401);
    const forbidden = await request(createTestApp({ role: 'user' }).app)
      .get('/api/v1/contacts')
      .set('Authorization', authHeader('user'));
    expect(forbidden.status).toBe(403);

    const response = await request(app)
      .get('/api/v1/contacts?page=2&limit=5&search=Jamie&status=open')
      .set('Authorization', authHeader());

    expect(response.status).toBe(200);
    expect(response.body.meta).toEqual({
      page: 2,
      limit: 5,
      totalRecords: 1,
      totalPages: 1,
    });
    expect(contacts.list).toHaveBeenCalledWith({
      page: '2',
      limit: '5',
      search: 'Jamie',
      status: 'open',
    });
  });

  it('allows admins to resolve an inquiry and save a remark', async () => {
    const { app, contacts } = createTestApp();
    const response = await request(app)
      .patch('/api/v1/contacts/8')
      .set('Authorization', authHeader())
      .send({ status: 'resolved', remark: 'Called back' });

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({ status: 'resolved', remark: 'Called back' });
    expect(contacts.update).toHaveBeenCalledWith('8', { status: 'resolved', remark: 'Called back' });
  });

  it('serves public gallery categories and paginated images with joined category fields', async () => {
    const { app, gallery } = createTestApp();
    const categories = await request(app).get('/api/v1/gallery-categories?page=2&limit=5&search=land');
    expect(categories.status).toBe(200);
    expect(categories.body.data).toEqual([{ id: 2, name: 'Landscape' }]);
    expect(categories.body.meta).toEqual({
      page: 2, limit: 5, totalRecords: 1, totalPages: 1,
    });
    expect(gallery.listCategories).toHaveBeenCalledWith({
      page: '2', limit: '5', search: 'land',
    });

    const category = await request(app).get('/api/v1/gallery-categories/2');
    expect(category.status).toBe(200);
    expect(category.body.data).toEqual({ id: 2, name: 'Landscape' });

    const images = await request(app)
      .get('/api/v1/gallery?page=2&limit=5&search=sky&category_id=2');
    expect(images.status).toBe(200);
    expect(images.body.data[0]).toMatchObject({
      id: 9,
      category_id: 2,
      category_name: 'Landscape',
      image: '/uploads/gallery/blue.jpg',
    });
    expect(images.body.meta).toEqual({
      page: 2, limit: 5, totalRecords: 1, totalPages: 1,
    });
    expect(gallery.listImages).toHaveBeenCalledWith({
      page: '2', limit: '5', search: 'sky', category_id: '2',
    });

    const image = await request(app).get('/api/v1/gallery/9');
    expect(image.status).toBe(200);
    expect(image.body.data).toMatchObject({ id: 9, category_name: 'Landscape' });
  });

  it('restricts gallery category writes to admins and trims category names', async () => {
    const { app, gallery } = createTestApp();
    const unauthenticated = await request(app)
      .post('/api/v1/gallery-categories')
      .send({ name: ' Nature ' });
    expect(unauthenticated.status).toBe(401);

    const regularUser = await request(createTestApp({ role: 'user' }).app)
      .post('/api/v1/gallery-categories')
      .set('Authorization', authHeader('user'))
      .send({ name: ' Nature ' });
    expect(regularUser.status).toBe(403);

    const created = await request(app)
      .post('/api/v1/gallery-categories')
      .set('Authorization', authHeader())
      .send({ name: ' Nature ' });
    expect(created.status).toBe(201);
    expect(gallery.createCategory).toHaveBeenCalledWith('Nature');

    const updated = await request(app)
      .patch('/api/v1/gallery-categories/2')
      .set('Authorization', authHeader())
      .send({ name: ' Outdoors ' });
    expect(updated.status).toBe(200);
    expect(gallery.updateCategory).toHaveBeenCalledWith('2', 'Outdoors');

    const deleted = await request(app)
      .delete('/api/v1/gallery-categories/2')
      .set('Authorization', authHeader());
    expect(deleted.status).toBe(200);
    expect(gallery.deleteCategory).toHaveBeenCalledWith('2');
  });

  it('lists gallery videos publicly and protects validated video management routes', async () => {
    const { app, videoGallery } = createTestApp();
    const listed = await request(app)
      .get('/api/v1/gallery-videos?page=2&limit=5&search=camp&category_id=2');

    expect(listed.status).toBe(200);
    expect(listed.body.data[0]).toMatchObject({
      category_name: 'Landscape',
      title: 'Health camp',
      embed_url: 'https://www.youtube-nocookie.com/embed/abcdefghijk',
    });
    expect(videoGallery.list).toHaveBeenCalledWith({
      page: '2', limit: '5', search: 'camp', category_id: '2',
    });

    const denied = await request(app)
      .post('/api/v1/gallery-videos')
      .send({
        category_id: '2',
        title: 'Health camp',
        embed_code: '<iframe src="https://www.youtube.com/embed/abcdefghijk"></iframe>',
      });
    expect(denied.status).toBe(401);

    const regularUserApp = createTestApp({ role: 'user' }).app;
    const forbidden = await request(regularUserApp)
      .post('/api/v1/gallery-videos')
      .set('Authorization', authHeader('user'))
      .send({
        category_id: '2',
        title: 'Health camp',
        embed_code: '<iframe src="https://www.youtube.com/embed/abcdefghijk"></iframe>',
      });
    expect(forbidden.status).toBe(403);

    const embedCode = '<iframe src="https://www.youtube.com/embed/abcdefghijk"></iframe>';
    const created = await request(app)
      .post('/api/v1/gallery-videos')
      .set('Authorization', authHeader())
      .send({
        category_id: '2',
        title: ' Health camp ',
        description: 'Community services',
        embed_code: embedCode,
      });
    expect(created.status).toBe(201);
    expect(videoGallery.create).toHaveBeenCalledWith({
      categoryId: '2',
      title: 'Health camp',
      description: 'Community services',
      embedCode,
    });

    const invalidEmbed = await request(app)
      .post('/api/v1/gallery-videos')
      .set('Authorization', authHeader())
      .send({
        category_id: '2',
        title: 'Unsafe embed',
        embed_code: '<iframe src="https://example.com/embed/abcdefghijk"></iframe>',
      });
    expect(invalidEmbed.status).toBe(422);
    expect(videoGallery.create).toHaveBeenCalledTimes(1);

    const updated = await request(app)
      .patch('/api/v1/gallery-videos/12')
      .set('Authorization', authHeader())
      .send({ description: 'Updated description' });
    expect(updated.status).toBe(200);
    expect(videoGallery.update).toHaveBeenCalledWith('12', {
      description: 'Updated description',
    });

    const fetched = await request(app).get('/api/v1/gallery-videos/12');
    expect(fetched.status).toBe(200);
    expect(fetched.body.data.title).toBe('Health camp');

    const deleted = await request(app)
      .delete('/api/v1/gallery-videos/12')
      .set('Authorization', authHeader());
    expect(deleted.status).toBe(200);
    expect(videoGallery.delete).toHaveBeenCalledWith('12');
  });

  it('provides public magazine listing and admin-only PDF CRUD', async () => {
    const { app, magazines } = createTestApp();
    const listed = await request(app)
      .get('/api/v1/magazines?page=2&limit=5&search=annual');
    expect(listed.status).toBe(200);
    expect(listed.body.data[0].magazine_name).toBe('Annual Review');
    expect(magazines.list).toHaveBeenCalledWith({
      page: '2', limit: '5', search: 'annual',
    });

    const denied = await request(app)
      .post('/api/v1/magazines')
      .field('magazine_name', 'Annual Review')
      .attach('pdf_file', Buffer.from('%PDF-1.4\\n'), {
        filename: 'annual.pdf',
        contentType: 'application/pdf',
      });
    expect(denied.status).toBe(401);

    const regularUserApp = createTestApp({ role: 'user' }).app;
    const forbidden = await request(regularUserApp)
      .post('/api/v1/magazines')
      .set('Authorization', authHeader('user'))
      .field('magazine_name', 'Annual Review')
      .attach('pdf_file', Buffer.from('%PDF-1.4\\n'), {
        filename: 'annual.pdf',
        contentType: 'application/pdf',
      });
    expect(forbidden.status).toBe(403);

    const invalidPdf = await request(app)
      .post('/api/v1/magazines')
      .set('Authorization', authHeader())
      .field('magazine_name', 'Invalid PDF')
      .attach('pdf_file', Buffer.from('not a PDF'), {
        filename: 'invalid.pdf',
        contentType: 'application/pdf',
      });
    expect(invalidPdf.status).toBe(422);
    expect(magazines.create).not.toHaveBeenCalled();

    const response = await request(app)
      .post('/api/v1/magazines')
      .set('Authorization', authHeader())
      .field('magazine_name', ' Annual Review ')
      .attach('pdf_file', Buffer.from('%PDF-1.4\\nmagazine'), {
        filename: 'annual.pdf',
        contentType: 'application/pdf',
      });
    expect(response.status).toBe(201);
    const [createFields, uploadedFile] = magazines.create.mock.calls[0];
    expect(createFields).toEqual({ magazine_name: 'Annual Review' });
    expect(uploadedFile.mimetype).toBe('application/pdf');
    try {
      expect(await fs.readdir(magazineUploadDirectory)).toContain(uploadedFile.filename);
    } finally {
      await cleanupUploadedMagazineFile(uploadedFile);
    }

    const fetched = await request(app).get('/api/v1/magazines/21');
    expect(fetched.status).toBe(200);
    expect(fetched.body.data.magazine_name).toBe('Annual Review');

    const updated = await request(app)
      .patch('/api/v1/magazines/21')
      .set('Authorization', authHeader())
      .send({ magazine_name: 'Annual Review updated' });
    expect(updated.status).toBe(200);
    expect(magazines.update).toHaveBeenCalledWith('21', {
      magazine_name: 'Annual Review updated',
    }, undefined);

    const deleted = await request(app)
      .delete('/api/v1/magazines/21')
      .set('Authorization', authHeader());
    expect(deleted.status).toBe(200);
    expect(magazines.delete).toHaveBeenCalledWith('21');
  });

  it('serves financial reports publicly and restricts validated PDF CRUD to admins', async () => {
    const { app, financialReports } = createTestApp();
    const listed = await request(app)
      .get('/api/v1/financial-reports?report_type=audit&page=2&limit=5&search=2025');
    expect(listed.status).toBe(200);
    expect(listed.body.data[0]).toMatchObject({
      report_type: 'audit',
      title: 'Audit Report FY 2025-26',
    });
    expect(financialReports.list).toHaveBeenCalledWith({
      report_type: 'audit',
      page: '2',
      limit: '5',
      search: '2025',
    });

    const unauthorized = await request(app)
      .post('/api/v1/financial-reports')
      .field('report_type', 'annual')
      .field('title', 'Annual Report FY 2025-26');
    expect(unauthorized.status).toBe(401);

    const regularUserApp = createTestApp({ role: 'user' }).app;
    const forbidden = await request(regularUserApp)
      .post('/api/v1/financial-reports')
      .set('Authorization', authHeader('user'))
      .field('report_type', 'annual')
      .field('title', 'Annual Report FY 2025-26')
      .attach('pdf_file', Buffer.from('%PDF-1.4\\n'), {
        filename: 'annual.pdf',
        contentType: 'application/pdf',
      });
    expect(forbidden.status).toBe(403);

    const invalidType = await request(app)
      .post('/api/v1/financial-reports')
      .set('Authorization', authHeader())
      .field('report_type', 'other')
      .field('title', 'Invalid report')
      .attach('pdf_file', Buffer.from('%PDF-1.4\\n'), {
        filename: 'report.pdf',
        contentType: 'application/pdf',
      });
    expect(invalidType.status).toBe(422);
    expect(financialReports.create).not.toHaveBeenCalled();

    const created = await request(app)
      .post('/api/v1/financial-reports')
      .set('Authorization', authHeader())
      .field('report_type', 'annual')
      .field('title', ' Annual Report FY 2025-26 ')
      .attach('pdf_file', Buffer.from('%PDF-1.4\\nannual report'), {
        filename: 'annual-report.pdf',
        contentType: 'application/pdf',
      });
    expect(created.status).toBe(201);
    expect(financialReports.create).toHaveBeenCalledWith(
      { report_type: 'annual', title: 'Annual Report FY 2025-26' },
      expect.objectContaining({ mimetype: 'application/pdf' }),
    );
    const servedFile = await request(app).get(created.body.data.file_url);
    expect(servedFile.status).toBe(200);
    expect(servedFile.headers['content-disposition']).toBe('inline');
    expect(servedFile.headers['cross-origin-resource-policy']).toBe('cross-origin');
    await removeFinancialReportFile(created.body.data.file_url);

    const invalidPdf = await request(app)
      .post('/api/v1/financial-reports')
      .set('Authorization', authHeader())
      .field('report_type', 'audit')
      .field('title', 'Invalid PDF')
      .attach('pdf_file', Buffer.from('not a PDF'), {
        filename: 'invalid.pdf',
        contentType: 'application/pdf',
      });
    expect(invalidPdf.status).toBe(422);

    const updated = await request(app)
      .patch('/api/v1/financial-reports/41')
      .set('Authorization', authHeader())
      .field('title', 'Updated audit report');
    expect(updated.status).toBe(200);
    expect(financialReports.update).toHaveBeenCalledWith(
      '41',
      { title: 'Updated audit report' },
      undefined,
    );

    const deleted = await request(app)
      .delete('/api/v1/financial-reports/41')
      .set('Authorization', authHeader());
    expect(deleted.status).toBe(200);
    expect(financialReports.delete).toHaveBeenCalledWith('41');
  });

  it('serves public news, events, and bulletins with paginated search', async () => {
    const { app, news, events, bulletins } = createTestApp();
    const newsResponse = await request(app)
      .get('/api/v1/news?page=2&limit=5&search=camp');
    const eventsResponse = await request(app)
      .get('/api/v1/events?page=3&limit=4&search=health');
    const bulletinsResponse = await request(app)
      .get('/api/v1/bulletins?page=1&limit=6&search=latest');

    expect(newsResponse.status).toBe(200);
    expect(newsResponse.body.data[0]).toMatchObject({
      title: 'Health camp',
      date: '2026-11-01',
      images: ['/uploads/news/news.jpg'],
    });
    expect(newsResponse.body.meta).toEqual({
      page: 2, limit: 5, totalRecords: 1, totalPages: 1,
    });
    expect(news.list).toHaveBeenCalledWith({ page: '2', limit: '5', search: 'camp' });
    expect(eventsResponse.status).toBe(200);
    expect(events.list).toHaveBeenCalledWith({ page: '3', limit: '4', search: 'health' });
    expect(bulletinsResponse.status).toBe(200);
    expect(bulletins.list).toHaveBeenCalledWith({ page: '1', limit: '6', search: 'latest' });
  });

  it('restricts content writes to admins and accepts valid multiple news images and bulletin PDFs', async () => {
    const { app, news, bulletins } = createTestApp();
    const unauthorized = await request(app)
      .post('/api/v1/news')
      .field('title', 'Health camp')
      .field('description', 'Community news')
      .field('date', '2026-11-01');
    expect(unauthorized.status).toBe(401);

    const regularUserApp = createTestApp({ role: 'user' }).app;
    const forbidden = await request(regularUserApp)
      .post('/api/v1/bulletins')
      .set('Authorization', authHeader('user'))
      .field('title', 'Hospital bulletin')
      .field('description', 'Latest updates')
      .attach('pdf_file', Buffer.from('%PDF-1.4\\n'), {
        filename: 'bulletin.pdf',
        contentType: 'application/pdf',
      });
    expect(forbidden.status).toBe(403);

    const createdNews = await request(app)
      .post('/api/v1/news')
      .set('Authorization', authHeader())
      .field('title', ' Health camp ')
      .field('description', ' Community news ')
      .field('date', '2026-11-01')
      .attach('images', Buffer.from([0xff, 0xd8, 0xff, 0x00]), {
        filename: 'camp-one.jpg',
        contentType: 'image/jpeg',
      })
      .attach('images', Buffer.from([0xff, 0xd8, 0xff, 0x01]), {
        filename: 'camp-two.jpg',
        contentType: 'image/jpeg',
      });
    expect(createdNews.status).toBe(201);
    const newsFields = news.create.mock.calls[0][0];
    expect(newsFields).toMatchObject({
      title: 'Health camp',
      description: 'Community news',
      date: '2026-11-01',
    });
    expect(newsFields.images).toHaveLength(2);
    await Promise.all(newsFields.images.map((image) => removeContentFile(image, 'news')));

    const createdBulletin = await request(app)
      .post('/api/v1/bulletins')
      .set('Authorization', authHeader())
      .field('title', ' Hospital bulletin ')
      .field('description', ' Latest updates ')
      .attach('pdf_file', Buffer.from('%PDF-1.4\\n bulletin'), {
        filename: 'bulletin.pdf',
        contentType: 'application/pdf',
      });
    expect(createdBulletin.status).toBe(201);
    const bulletinFields = bulletins.create.mock.calls[0][0];
    expect(bulletinFields).toMatchObject({
      title: 'Hospital bulletin',
      description: 'Latest updates',
      pdfFileUrl: expect.stringMatching(/^\/uploads\/bulletins\/.+\.pdf$/),
    });
    await removeContentFile(bulletinFields.pdfFileUrl, 'bulletins');
  });

  it('rejects invalid news image signatures and invalid bulletin PDFs', async () => {
    const { app, news, bulletins } = createTestApp();
    const invalidImage = await request(app)
      .post('/api/v1/news')
      .set('Authorization', authHeader())
      .field('title', 'Unsafe image')
      .field('description', 'Invalid image content')
      .field('date', '2026-11-01')
      .attach('images', Buffer.from('not an image'), {
        filename: 'fake.jpg',
        contentType: 'image/jpeg',
      });
    expect(invalidImage.status).toBe(422);
    expect(news.create).not.toHaveBeenCalled();

    const invalidPdf = await request(app)
      .post('/api/v1/bulletins')
      .set('Authorization', authHeader())
      .field('title', 'Invalid PDF')
      .field('description', 'Invalid file content')
      .attach('pdf_file', Buffer.from('not a PDF'), {
        filename: 'invalid.pdf',
        contentType: 'application/pdf',
      });
    expect(invalidPdf.status).toBe(422);
    expect(bulletins.create).not.toHaveBeenCalled();
  });

  it('protects gallery writes and cleans an uploaded file rejected by signature validation', async () => {
    const { app, gallery } = createTestApp();
    const before = await fs.readdir(galleryUploadDirectory).catch((error) =>
      error.code === 'ENOENT' ? [] : Promise.reject(error));
    const denied = await request(app)
      .post('/api/v1/gallery')
      .field('category_id', '2')
      .field('ititle', 'Blue sky')
      .attach('image', Buffer.from('not a jpeg'), {
        filename: 'invalid.jpg',
        contentType: 'image/jpeg',
      });
    expect(denied.status).toBe(401);

    const response = await request(app)
      .post('/api/v1/gallery')
      .set('Authorization', authHeader())
      .field('category_id', '2')
      .field('ititle', 'Blue sky')
      .attach('image', Buffer.from('not a jpeg'), {
        filename: 'invalid.jpg',
        contentType: 'image/jpeg',
      });

    expect(response.status).toBe(422);
    expect(gallery.createImage).not.toHaveBeenCalled();
    expect(await fs.readdir(galleryUploadDirectory)).toEqual(before);
  });

  it('uploads a supported image, serves it, and accepts metadata-only updates', async () => {
    const { app, gallery } = createTestApp();
    const response = await request(app)
      .post('/api/v1/gallery')
      .set('Authorization', authHeader())
      .field('category_id', '2')
      .field('ititle', 'Blue sky')
      .attach(
        'image',
        Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/rO0AAAAASUVORK5CYII=', 'base64'),
        { filename: 'pixel.png', contentType: 'image/png' },
      );

    expect(response.status).toBe(201);
    const storedPath = gallery.createImage.mock.calls[0][0].image;
    expect(storedPath).toMatch(/^\/uploads\/gallery\/[0-9a-f-]+\.png$/);
    try {
      const servedImage = await request(app).get(storedPath);
      expect(servedImage.status).toBe(200);
      expect(servedImage.headers['content-type']).toContain('image/png');
      expect(servedImage.headers['cross-origin-resource-policy']).toBe('cross-origin');
    } finally {
      await cleanupUploadedGalleryFile({
        path: path.join(galleryUploadDirectory, path.basename(storedPath)),
      });
    }

    const updated = await request(app)
      .patch('/api/v1/gallery/9')
      .set('Authorization', authHeader())
      .field('ititle', 'Blue sky updated')
      .field('category_id', '2');
    expect(updated.status).toBe(200);
    expect(gallery.updateImage).toHaveBeenCalledWith('9', {
      categoryId: '2',
      title: 'Blue sky updated',
    });

    const deleted = await request(app)
      .delete('/api/v1/gallery/9')
      .set('Authorization', authHeader());
    expect(deleted.status).toBe(200);
    expect(gallery.deleteImage).toHaveBeenCalledWith('9');
  });

  it('does not expose unexpected error details in test or production responses', async () => {
    const { app } = createTestApp({
      authOverrides: {
        login: jest.fn().mockRejectedValue(new Error('database connection secret')),
      },
    });
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: user.email, password: 'Strong!Password123' });

    expect(response.status).toBe(500);
    expect(response.body.message).toBe('Internal server error');
    expect(JSON.stringify(response.body)).not.toContain('database connection secret');
  });
});
