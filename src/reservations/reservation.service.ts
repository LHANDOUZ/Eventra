import { Model } from 'mongoose';
import {
  Reservation,
  ReservationDocument,
  ReservationStatus,
} from './reservation.schema.js';
import { InjectModel } from '@nestjs/mongoose';
import {
  HttpException,
  HttpStatus,
  Injectable,
  Param,
  Patch,
} from '@nestjs/common';
import { CreateReservationDto } from './dto/create-reservation.dto.js';
import { Event, EventDocument } from '../events/event.schema.js';

@Injectable()
export class ReservationService {
  constructor(
    @InjectModel(Reservation.name)
    private readonly reservationModel: Model<ReservationDocument>,
    @InjectModel(Event.name)
    private readonly eventModel: Model<EventDocument>,
  ) {}

  async getReservations(): Promise<ReservationDocument[]> {
    const reservations = await this.reservationModel.find();

    return reservations;
  }

  async getReservation(reservationId: string): Promise<ReservationDocument> {
    const reservation = await this.reservationModel.findById(reservationId);

    if (!reservation) {
      throw new HttpException('Reservation not found', HttpStatus.NOT_FOUND);
    }

    return reservation;
  }

  async createReservation(
    data: CreateReservationDto,
  ): Promise<ReservationDocument> {
    const event = await this.eventModel.findById(data.event);

    if (!event) {
      throw new HttpException('Event not found', HttpStatus.NOT_FOUND);
    }

    const ticketCategory = event.ticketCategories.find(
      (ticket) => ticket._id.toString() === data.ticketCategory,
    );

    if (!ticketCategory) {
      throw new HttpException(
        'Ticket category not found',
        HttpStatus.NOT_FOUND,
      );
    }

    if (ticketCategory.availableStock < data.quantity) {
      throw new HttpException('Ticket are sold out', HttpStatus.CONFLICT);
    }

    const session = await this.eventModel.db.startSession();

    let reservation = null;

    try {
      session.startTransaction();
      const updated = await this.eventModel.findOneAndUpdate(
        {
          _id: data.event,
          ticketCategories: {
            $elemMatch: {
              _id: ticketCategory._id,
              availableStock: { $gte: data.quantity },
            },
          },
        },
        {
          $inc: {
            'ticketCategories.$.availableStock': -data.quantity,
          },
        },
        { session, new: true },
      );

      if (!updated) {
        throw new Error('Insufficient stock');
      }

      [reservation] = await this.reservationModel.create([data], { session });

      await session.commitTransaction();
    } catch {
      await session.abortTransaction();

      throw new HttpException('Transaction failed', HttpStatus.CONFLICT);
    } finally {
      await session.endSession();
    }

    return reservation;
  }

  @Patch(':id')
  async cancelReservation(
    @Param() reservationId: string,
  ): Promise<ReservationDocument> {
    const reservation = await this.reservationModel.findById(reservationId);

    if (!reservation) {
      throw new HttpException('Reservation not found', HttpStatus.NOT_FOUND);
    }

    const event = await this.eventModel.findById(reservation.event);

    if (!event) {
      throw new HttpException('Event not found', HttpStatus.NOT_FOUND);
    }

    const ticketCategory = event.ticketCategories.find(
      (ticket) =>
        ticket._id.toString() === reservation.ticketCategory.toString(),
    );

    if (!ticketCategory) {
      throw new HttpException(
        'Ticket category not found',
        HttpStatus.NOT_FOUND,
      );
    }

    const session = await this.eventModel.db.startSession();

    try {
      session.startTransaction();

      await this.eventModel.findOneAndUpdate(
        {
          _id: reservation.event,
          ticketCategories: {
            $elemMatch: {
              _id: ticketCategory._id,
            },
          },
        },
        {
          $inc: {
            'ticketCategories.$.availableStock': +reservation.quantity,
          },
        },
      );

      reservation.status = ReservationStatus.CANCELLED;

      await reservation.save();

      await session.commitTransaction();
    } catch {
      await session.abortTransaction();
      throw new HttpException('Tranaction failed', HttpStatus.CONFLICT);
    } finally {
      await session.endSession();
    }

    return reservation;
  }
}
