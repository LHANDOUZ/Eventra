import { Body, Controller, Get, Post } from '@nestjs/common';
import { ReservationService } from './reservation.service.js';
import { ReturnMessage } from '../utils/interfaces/ReturnMessage.js';
import { ReservationDocument } from './reservation.schema.js';
import { CreateReservationDto } from './dto/create-reservation.dto.js';

@Controller('reservations')
export class ReservationController {
  constructor(private readonly reservationService: ReservationService) {}

  @Get()
  async getReservations(): Promise<ReturnMessage<ReservationDocument[]>> {
    const reservations = await this.reservationService.getReservations();

    return {
      success: true,
      message: 'Reservations fetched successfully',
      data: reservations,
    };
  }

  @Post()
  async createReservation(
    @Body() data: CreateReservationDto,
  ): Promise<ReturnMessage<ReservationDocument>> {
    const reservation = await this.reservationService.createReservation(data);

    return {
      success: true,
      message: 'Reservations fetched successfully',
      data: reservation,
    };
  }
}
