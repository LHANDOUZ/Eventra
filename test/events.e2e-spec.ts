import { jest } from '@jest/globals';
import { Test } from '@nestjs/testing';
import {
  ExecutionContext,
  INestApplication,
  ValidationPipe,
} from '@nestjs/common';
import { getModelToken } from '@nestjs/mongoose';
import request from 'supertest';
import { Event } from '../src/events/event.schema.js';
import { EventController } from '../src/events/event.controller.js';
import { EventService } from '../src/events/event.service.js';
import { JwtAuthGuard } from '../src/auth/guards/jwt-auth.guard.js';

describe('Events HTTP', () => {
  let app: INestApplication;
  const model = { create: jest.fn(), findById: jest.fn() };
  const data = {
    title: 'Concert',
    description: 'Live music',
    location: 'Rabat',
    startsAt: '2027-01-01T10:00:00Z',
    endsAt: '2027-01-01T12:00:00Z',
    ticketCategories: [
      { title: 'Standard', price: 100, capacity: 10, availableStock: 10 },
    ],
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({
      controllers: [EventController],
      providers: [
        EventService,
        { provide: getModelToken(Event.name), useValue: model },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({
        canActivate(context: ExecutionContext) {
          context.switchToHttp().getRequest().user = {
            id: '507f1f77bcf86cd799439013',
            email: 'test@example.com',
          };
          return true;
        },
      })
      .compile();
    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });

  afterEach(() => jest.clearAllMocks());
  afterAll(async () => {
    await app.close();
  });

  it('rejects invalid event data', async () => {
    await request(app.getHttpServer())
      .post('/events')
      .send({ title: '' })
      .expect(400);
    expect(model.create).not.toHaveBeenCalled();
  });

  it('creates an event with valid data', async () => {
    model.create.mockReturnValue(Promise.resolve({ ...data, _id: 'event-id' }));

    const response = await request(app.getHttpServer())
      .post('/events')
      .send(data)
      .expect(201);

    expect(response.body.data.title).toBe('Concert');
    expect(model.create).toHaveBeenCalled();
  });

  it('returns 404 for an absent event', async () => {
    model.findById.mockReturnValue(Promise.resolve(null));
    await request(app.getHttpServer())
      .get('/events/507f1f77bcf86cd799439011')
      .expect(404);
  });
});
