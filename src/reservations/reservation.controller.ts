import { Controller, Get } from '@nestjs/common';
import { ReservationService } from './reservation.service.js';
import { ReturnMessage } from '../utils/interfaces/ReturnMessage.js';
import { ReservationDocument } from './reservation.schema.js';

@Controller('reservations')
export class ReservationController {
  constructor(private readonly reservationService: ReservationService) {}

  @Get()
  async getReservations(): Promise<ReturnMessage<ReservationDocument>> {
    const reservations = await this.reservationService.getReservations();

    return {
      success: true,
      message: 'Reservations fetched successfully',
      data: reservations,
    };
  }
}
