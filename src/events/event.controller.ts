import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { EventService } from './event.service.js';
import { EventDocument } from './event.schema.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { ReturnMessage } from '../utils/interfaces/ReturnMessage.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { FindEventQueryDto } from './dto/find-event-query.dto.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import type { AuthenticatedRequest } from '../utils/types/AuthenticatedRequest.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { UserRole } from '../users/user.schema.js';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('events')
export class EventController {
  constructor(private readonly eventService: EventService) {}

  @Get()
  async getEvents(
    @Query() query: FindEventQueryDto,
  ): Promise<ReturnMessage<EventDocument[]>> {
    const { events, pagination } = await this.eventService.getEvents(query);

    return {
      success: true,
      message: 'Events fetched successfully',
      data: events,
      pagination,
    };
  }

  @Get(':id')
  async getEvent(
    @Param('id') eventId: string,
  ): Promise<ReturnMessage<EventDocument>> {
    const event = await this.eventService.getEvent(eventId);

    return {
      success: true,
      message: 'Event fetched successfully',
      data: event,
    };
  }

  @Roles(UserRole.ADMIN)
  @Post()
  async createEvent(
    @Body() data: CreateEventDto,
    @Req() req: AuthenticatedRequest,
  ): Promise<ReturnMessage<EventDocument>> {
    console.log(req.user);
    const event = await this.eventService.createEvent(data, req.user.id);

    return {
      success: true,
      message: 'Event created successfully',
      data: event,
    };
  }

  @Roles(UserRole.ADMIN)
  @Patch(':id')
  async updateEvent(
    @Param('id') eventId: string,
    @Body() data: UpdateEventDto,
  ): Promise<ReturnMessage<EventDocument>> {
    const event = await this.eventService.updateEvent(eventId, data);

    return {
      success: true,
      message: 'Event updated successfully',
      data: event,
    };
  }

  @Roles(UserRole.ADMIN)
  @Delete(':id')
  async deleteEvent(@Param('id') eventId: string): Promise<ReturnMessage> {
    await this.eventService.deleteEvent(eventId);

    return {
      success: true,
      message: 'Event deleted successfully',
    };
  }
}
