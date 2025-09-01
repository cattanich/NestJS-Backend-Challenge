import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';

describe('AppController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    // Create a standalone app for testing
    app = await Test.createTestingModule({
      imports: [],
    }).compile().then(module => module.createNestApplication());

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  // Simple test to check if app initializes
  it('should be defined', () => {
    expect(app).toBeDefined();
  });

  // The API root should return 404 as there's no controller mapped to '/'
  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(404);
  });
});
