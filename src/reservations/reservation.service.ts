import { Model } from 'mongoose';
import { Reservation, ReservationDocument } from './reservation.schema.js';
import { InjectModel } from '@nestjs/mongoose';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { CreateReservationDto } from './dto/create-reservation.dto.js';
import { EventDocument, TicketCategory } from '../events/event.schema.js';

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

    if (ticketCategory.availableStock <= 0) {
      throw new HttpException('Ticket are sold out', HttpStatus.CONFLICT);
    }

    const session = await this.eventModel.db.startSession();

    let reservation = null;

    try {
      session.startTransaction();
      await this.eventModel.findOneAndUpdate(
        {
          _id: data.event,
          ticketCategories: {
            $elemMatch: {
              _id: ticketCategory._id,
              availableStock: { $gte: 1 },
            },
          },
        },
        {
          $inc: {
            'ticketCategories.$.availableStock': -data.quantity,
          },
        },
      );

      reservation = await this.reservationModel.create(data);

      await session.commitTransaction();
    } catch (error) {
      await session.abortTransaction();

      throw new HttpException('Transaction faild', HttpStatus.CONFLICT);
    } finally {
      await session.endSession();
    }

    return reservation;
  }
}
