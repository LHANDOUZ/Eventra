import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ReservationService } from './reservation.service.js';
import { ReturnMessage } from '../utils/interfaces/ReturnMessage.js';
import { ReservationDocument } from './reservation.schema.js';
import { CreateReservationDto } from './dto/create-reservation.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthenticatedRequest } from '../utils/types/AuthenticatedRequest.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../users/user.schema.js';

@UseGuards(JwtAuthGuard)
@Controller('reservations')
export class ReservationController {
  constructor(private readonly reservationService: ReservationService) {}

  @Roles(UserRole.USER)
  @Get()
  async getReservations(
    @Req() req: AuthenticatedRequest,
  ): Promise<ReturnMessage<ReservationDocument[]>> {
    const reservations = await this.reservationService.getReservations(
      req.user.id,
    );

    return {
      success: true,
      message: 'Reservations fetched successfully',
      data: reservations,
    };
  }

  @Roles(UserRole.USER)
  @Get(':id')
  async getReservation(
    @Param('id') reservationId: string,
    @Req() req: AuthenticatedRequest,
  ): Promise<ReturnMessage<ReservationDocument>> {
    const reservation = await this.reservationService.getReservation(
      reservationId,
      req.user.id,
    );

    return {
      success: true,
      message: 'Reservation fetchd successfully',
      data: reservation,
    };
  }

  @Roles(UserRole.USER)
  @Post()
  async createReservation(
    @Body() data: CreateReservationDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<ReturnMessage<ReservationDocument>> {
    const reservation = await this.reservationService.createReservation(
      data,
      req.user.id,
    );

    return {
      success: true,
      message: 'Reservations fetched successfully',
      data: reservation,
    };
  }

  @Roles(UserRole.USER)
  @Patch(':id/cancel')
  async cancelReservation(
    @Param('id') reservationId: string,
    @Req() req: AuthenticatedRequest,
  ): Promise<ReturnMessage<ReservationDocument>> {
    const reservation = await this.reservationService.cancelReservation(
      reservationId,
      req.user.id,
    );

    return {
      success: true,
      message: 'Reservation Cancelled successfully',
      data: reservation,
    };
  }
}
