const request = require('supertest');
const express = require('express');
const dotenv = require('dotenv');
const morgan = require('morgan');

// Import the app components
const logger = require('../middlewares/logger');
const apiRoutes = require('../routes/index');

// Mock Prisma to avoid database operations during testing
jest.mock('../db', () => ({
  user: {
    create: jest.fn(),
    findMany: jest.fn(),
  },
  category: {
    create: jest.fn(),
  },
  post: {
    create: jest.fn(),
    update: jest.fn(),
  },
}));

const prisma = require('../db');

// Create test app
const createTestApp = () => {
  const app = express();
  
  dotenv.config();
  
  // Middleware setup (same as main.js)
  app.use(express.json());
  app.use(morgan('dev'));
  app.use(express.urlencoded({ extended: true }));
  app.use(logger);
  
  app.use('/api', apiRoutes);
  
  return app;
};

describe('POST /api/users/posts', () => {
  let app;

  beforeEach(() => {
    app = createTestApp();
    
    // Reset all mocks before each test
    jest.clearAllMocks();
    
    // Setup default mock implementations
    prisma.user.create.mockResolvedValue({
      id: 1,
      name: 'jorge',
      email: 'test@posteo.ie',
      createdAt: new Date(),
    });

    prisma.category.create.mockResolvedValue({
      id: 1,
      name: 'patinetas',
    });

    prisma.post.create.mockResolvedValue({
      id: 1,
      name: 'test-post',
      content: 'test-content',
      user: {
        id: 1,
        name: 'jorge',
        email: 'test@posteo.ie',
      },
    });

    prisma.post.update.mockResolvedValue({
      id: 1,
      name: 'test-post',
      content: 'test-content',
      categories: [
        { id: 1, name: 'patinetas' },
        { id: 2, name: 'random-cat-1' },
        { id: 3, name: 'random-cat-2' },
      ],
    });

    prisma.user.findMany.mockResolvedValue([
      { id: 1, name: 'jorge', email: 'test1@posteo.ie', createdAt: new Date() },
      { id: 2, name: 'maria', email: 'test2@posteo.ie', createdAt: new Date() },
    ]);
  });

  describe('Successful requests', () => {
    test('should create post successfully with valid name', async () => {
      const response = await request(app)
        .post('/api/users/posts')
        .send({ name: 'testuser' })
        .expect(200);

      expect(response.body).toHaveProperty('status', 'success');
      expect(response.body).toHaveProperty('data');
      expect(response.body.data).toHaveProperty('hashed');
      expect(response.body.data).toHaveProperty('name', 'jorge');
      expect(response.body.data).toHaveProperty('lastName', 'tirado');
      expect(response.body.data).toHaveProperty('sign');
      expect(response.body.data).toHaveProperty('post');
      expect(response.body.data).toHaveProperty('posted');

      // Verify that database operations were called
      expect(prisma.user.create).toHaveBeenCalledTimes(1);
      expect(prisma.category.create).toHaveBeenCalledTimes(1);
      expect(prisma.post.create).toHaveBeenCalledTimes(1);
      expect(prisma.post.update).toHaveBeenCalledTimes(1);
      expect(prisma.user.findMany).toHaveBeenCalledTimes(1);
    });

    test('should handle name with maximum allowed length (10 characters)', async () => {
      const response = await request(app)
        .post('/api/users/posts')
        .send({ name: '1234567890' })
        .expect(200);

      expect(response.body.status).toBe('success');
    });

    test('should handle name with minimum allowed length (1 character)', async () => {
      const response = await request(app)
        .post('/api/users/posts')
        .send({ name: 'a' })
        .expect(200);

      expect(response.body.status).toBe('success');
    });
  });

  describe('Validation errors', () => {
    test('should return 400 when name is missing', async () => {
      const response = await request(app)
        .post('/api/users/posts')
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Validation failed');
      expect(response.body).toHaveProperty('details');
      expect(response.body.details[0]).toHaveProperty('message', 'Name is required');
    });

    test('should return 400 when name is empty string', async () => {
      const response = await request(app)
        .post('/api/users/posts')
        .send({ name: '' })
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Validation failed');
      expect(response.body).toHaveProperty('details');
      expect(response.body.details[0]).toHaveProperty('message', 'Name cannot be empty');
    });

    test('should return 400 when name exceeds 10 characters', async () => {
      const response = await request(app)
        .post('/api/users/posts')
        .send({ name: '12345678901' }) // 11 characters
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Validation failed');
      expect(response.body).toHaveProperty('details');
      expect(response.body.details[0]).toHaveProperty('message', 'Name must be 10 characters or less');
    });

    test('should return 400 when name is not a string', async () => {
      const response = await request(app)
        .post('/api/users/posts')
        .send({ name: 123 })
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Validation failed');
      expect(response.body).toHaveProperty('details');
      expect(response.body.details[0]).toHaveProperty('message', 'Name must be a string');
    });

    test('should return 400 when name is null', async () => {
      const response = await request(app)
        .post('/api/users/posts')
        .send({ name: null })
        .expect(400);

      expect(response.body).toHaveProperty('error', 'Validation failed');
      expect(response.body).toHaveProperty('details');
    });
  });

  describe('Database error handling', () => {
    test('should handle user creation error', async () => {
      prisma.user.create.mockRejectedValue(new Error('Database connection failed'));

      await request(app)
        .post('/api/users/posts')
        .send({ name: 'testuser' })
        .expect(500);

      // The endpoint doesn't have error handling, so it will return 500
    });

    test('should handle category creation error', async () => {
      prisma.category.create.mockRejectedValue(new Error('Category creation failed'));

      await request(app)
        .post('/api/users/posts')
        .send({ name: 'testuser' })
        .expect(500);
    });

    test('should handle post creation error', async () => {
      prisma.post.create.mockRejectedValue(new Error('Post creation failed'));

      await request(app)
        .post('/api/users/posts')
        .send({ name: 'testuser' })
        .expect(500);
    });
  });

  describe('Response structure validation', () => {
    test('should return correct response structure', async () => {
      const response = await request(app)
        .post('/api/users/posts')
        .send({ name: 'testuser' })
        .expect(200);

      // Validate response structure
      expect(response.body).toEqual({
        status: 'success',
        data: {
          hashed: expect.any(String),
          name: 'jorge',
          lastName: 'tirado',
          secret: expect.any(String),
          sign: expect.any(String),
          post: expect.objectContaining({
            id: expect.any(Number),
            name: expect.any(String),
            content: expect.any(String),
            user: expect.objectContaining({
              id: expect.any(Number),
              name: expect.any(String),
              email: expect.any(String),
            }),
          }),
          posted: expect.objectContaining({
            id: expect.any(Number),
            name: expect.any(String),
            content: expect.any(String),
            categories: expect.arrayContaining([
              expect.objectContaining({
                id: expect.any(Number),
                name: expect.any(String),
              }),
            ]),
          }),
        },
      });
    });

    test('should return JWT token in response', async () => {
      const response = await request(app)
        .post('/api/users/posts')
        .send({ name: 'testuser' })
        .expect(200);

      expect(response.body.data.sign).toBeDefined();
      expect(typeof response.body.data.sign).toBe('string');
      
      // Basic JWT format validation (should have 3 parts separated by dots)
      const jwtParts = response.body.data.sign.split('.');
      expect(jwtParts).toHaveLength(3);
    });

    test('should return bcrypt hashed password', async () => {
      const response = await request(app)
        .post('/api/users/posts')
        .send({ name: 'testuser' })
        .expect(200);

      expect(response.body.data.hashed).toBeDefined();
      expect(typeof response.body.data.hashed).toBe('string');
      
      // Basic bcrypt hash validation (should start with $2b$ and have proper length)
      expect(response.body.data.hashed).toMatch(/^\$2b\$/);
      expect(response.body.data.hashed.length).toBeGreaterThan(50);
    });
  });
});
