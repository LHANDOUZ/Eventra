import { jest } from '@jest/globals';
import { Test } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { Event } from '../events/event.schema.js';
import { Reservation } from './reservation.schema.js';
import { ReservationService } from './reservation.service.js';

describe('ReservationService', () => {
  let service: ReservationService;
  const data = {
    event: '507f1f77bcf86cd799439011',
    ticketCategory: '507f1f77bcf86cd799439012',
    quantity: 2,
  };
  const userId = '507f1f77bcf86cd799439013';
  const session = {
    startTransaction: jest.fn(),
    commitTransaction: jest.fn(),
    abortTransaction: jest.fn(),
    endSession: jest.fn(),
  };
  const eventModel = {
    findById: jest.fn(),
    findOneAndUpdate: jest.fn(),
    db: { startSession: jest.fn().mockReturnValue(Promise.resolve(session)) },
  };
  const reservationModel = {
    create: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        ReservationService,
        { provide: getModelToken(Event.name), useValue: eventModel },
        {
          provide: getModelToken(Reservation.name),
          useValue: reservationModel,
        },
      ],
    }).compile();
    service = module.get(ReservationService);
  });

  function mockEvent(stock: number) {
    const event = {
      ticketCategories: [{ _id: data.ticketCategory, availableStock: stock }],
    };
    eventModel.findById.mockReturnValue(Promise.resolve(event));
  }

  it('creates a valid reservation', async () => {
    mockEvent(5);
    const reservation = { ...data, user: userId, status: 'confirmed' };
    eventModel.findOneAndUpdate.mockReturnValue(Promise.resolve({}));
    reservationModel.create.mockReturnValue(Promise.resolve([reservation]));

    const result = await service.createReservation(data, userId);

    expect(reservationModel.create).toHaveBeenCalledWith(
      [{ ...data, user: userId }],
      { session },
    );
    expect(session.commitTransaction).toHaveBeenCalled();
    expect(session.endSession).toHaveBeenCalled();
    expect(result).toEqual(reservation);
  });

  it('decrements stock by the requested quantity', async () => {
    mockEvent(5);
    eventModel.findOneAndUpdate.mockReturnValue(Promise.resolve({}));
    reservationModel.create.mockReturnValue(Promise.resolve([data]));

    await service.createReservation(data, userId);

    expect(eventModel.findOneAndUpdate).toHaveBeenCalledWith(
      {
        _id: data.event,
        ticketCategories: {
          $elemMatch: { _id: data.ticketCategory, availableStock: { $gte: 2 } },
        },
      },
      { $inc: { 'ticketCategories.$.availableStock': -2 } },
      { session, new: true },
    );
  });

  it('rejects insufficient stock', async () => {
    mockEvent(1);

    await expect(service.createReservation(data, userId)).rejects.toMatchObject(
      { status: 409 },
    );
    expect(reservationModel.create).not.toHaveBeenCalled();
    expect(eventModel.findOneAndUpdate).not.toHaveBeenCalled();
  });

  it('rejects a reservation if stock changed before the update', async () => {
    mockEvent(5);
    eventModel.findOneAndUpdate.mockReturnValue(Promise.resolve(null));

    await expect(service.createReservation(data, userId)).rejects.toMatchObject(
      { status: 409 },
    );
    expect(session.abortTransaction).toHaveBeenCalled();
    expect(reservationModel.create).not.toHaveBeenCalled();
  });

  it('only lists the current user reservations', async () => {
    reservationModel.find.mockReturnValue(Promise.resolve([]));

    await service.getReservations(userId);

    expect(reservationModel.find).toHaveBeenCalledWith({ user: userId });
  });

  it('does not return another user reservation by ID', async () => {
    reservationModel.findOne.mockReturnValue(Promise.resolve(null));

    await expect(
      service.getReservation(data.event, userId),
    ).rejects.toMatchObject({ status: 404 });

    expect(reservationModel.findOne).toHaveBeenCalledWith({
      _id: data.event,
      user: userId,
    });
  });

  it('does not allow cancelling another user reservation', async () => {
    reservationModel.findOne.mockReturnValue(Promise.resolve(null));

    await expect(
      service.cancelReservation(data.event, userId),
    ).rejects.toMatchObject({ status: 404 });

    expect(reservationModel.findOne).toHaveBeenCalledWith({
      _id: data.event,
      user: userId,
    });
    expect(session.startTransaction).not.toHaveBeenCalled();
  });
});
