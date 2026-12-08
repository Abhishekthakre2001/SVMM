import { afterEach, describe, expect, it } from '@jest/globals';
import express from 'express';
import request from 'supertest';
import { uploadHomeHighlightImage } from '../src/middlewares/contentUpload.middleware.js';
import { createHomeHighlightRoutes } from '../src/routes/homeHighlight.routes.js';
import { removeContentFile } from '../src/utils/contentFiles.js';
import { errorHandler } from '../src/middlewares/error.middleware.js';

const uploadedImages = [];
const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

afterEach(async () => {
  await Promise.all(uploadedImages.splice(0).map((imageUrl) =>
    removeContentFile(imageUrl, 'home-highlights')));
});

function createTestApp() {
  const controller = {
    list: (req, res) => res.json({ success: true, data: [] }),
    getById: (req, res) => res.json({ success: true, data: null }),
    create: (req, res) => {
      const imageUrl = `/uploads/home-highlights/${req.file.filename}`;
      uploadedImages.push(imageUrl);
      return res.status(201).json({
        success: true,
        data: { ...req.body, image_url: imageUrl },
      });
    },
    update: (req, res) => res.json({ success: true, data: req.body }),
    delete: (req, res) => res.json({ success: true }),
  };
  const authenticate = (req, res, next) => {
    req.user = { role: 'admin' };
    return next();
  };
  const app = express();
  app.use(express.json());
  app.use('/home-highlights', createHomeHighlightRoutes({
    controller,
    authenticate,
    uploadImage: uploadHomeHighlightImage,
  }));
  app.use(errorHandler);
  return app;
}

describe('homepage highlight image upload route', () => {
  it('accepts a valid image with the highlight text', async () => {
    const response = await request(createTestApp())
      .post('/home-highlights')
      .field('title', 'Community cardiac care')
      .field('description', 'Short description of this highlight.')
      .attach('image', validPng, {
        filename: 'highlight.png',
        contentType: 'image/png',
      });

    expect(response.status).toBe(201);
    expect(response.body.data).toMatchObject({
      title: 'Community cardiac care',
      description: 'Short description of this highlight.',
      image_url: expect.stringMatching(/^\/uploads\/home-highlights\//),
    });
  });

  it('rejects a new highlight without an image', async () => {
    const response = await request(createTestApp())
      .post('/home-highlights')
      .field('title', 'Community cardiac care')
      .field('description', 'Short description of this highlight.');

    expect(response.status).toBe(422);
  });
});
