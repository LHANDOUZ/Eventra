import { Model } from 'mongoose';
import { Reservation, ReservationDocument } from './reservation.schema.js';
import { InjectModel } from '@nestjs/mongoose';
import { Injectable } from '@nestjs/common';

@Injectable()
export class ReservationService {
  constructor(
    @InjectModel(Reservation.name)
    private readonly reservationModel: Model<ReservationDocument>,
  ) {}

  async getReservations(): Promise<ReservationDocument[]> {
    const reservations = await this.reservationModel.find();

    return reservations;
  }
}
