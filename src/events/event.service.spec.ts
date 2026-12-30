import { jest } from '@jest/globals';
import { Test } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Event } from './event.schema.js';
import { EventService } from './event.service.js';

describe('EventService', () => {
  let service: EventService;
  const limit = jest.fn();
  const skip = jest.fn().mockReturnValue({ limit });
  const model = {
    create: jest.fn(),
    find: jest.fn().mockReturnValue({ skip }),
    findById: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        EventService,
        { provide: getModelToken(Event.name), useValue: model },
      ],
    }).compile();
    service = module.get(EventService);
  });

  it('creates an event', async () => {
    const userId = '507f1f77bcf86cd799439013';
    const data = {
      title: 'Concert',
      description: 'Live music',
      location: 'Rabat',
      startsAt: '2027-01-01T10:00:00Z',
      endsAt: '2027-01-01T12:00:00Z',
      ticketCategories: [],
    };
    const event = { ...data, user: userId, _id: 'event-id' };
    model.create.mockReturnValue(Promise.resolve(event));

    const result = await service.createEvent(data, userId);

    expect(model.create).toHaveBeenCalledWith({ ...data, user: userId });
    expect(result).toEqual(event);
  });

  it('filters events by title and paginates', async () => {
    const events = [{ title: 'Concert' }];
    limit.mockReturnValue(Promise.resolve(events));

    const result = await service.getEvents({
      search: 'Concert',
      page: 2,
      limit: 5,
    });

    expect(model.find).toHaveBeenCalledWith({
      title: { $regex: 'Concert', $options: 'i' },
    });
    expect(skip).toHaveBeenCalledWith(5);
    expect(limit).toHaveBeenCalledWith(5);
    expect(result.events).toEqual(events);
  });

  it('returns 404 when the event is absent', async () => {
    model.findById.mockReturnValue(Promise.resolve(null));

    await expect(service.getEvent('missing')).rejects.toMatchObject({
      status: 404,
    });
  });
});
