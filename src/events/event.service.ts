import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Event, EventDocument } from './event.schema.js';
import { Model } from 'mongoose';
import { ReturnPagination } from '../utils/interfaces/ReturnPagination.js';
import { FindEventQueryDto } from './dto/find-event-query.dto.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';

@Injectable()
export class EventService {
  constructor(
    @InjectModel(Event.name)
    private readonly eventModel: Model<EventDocument>,
  ) {}
  async getEvents({
    page = 1,
    limit = 10,
    search = '',
    startsAt,
    endsAt,
  }: FindEventQueryDto): Promise<{
    events: EventDocument[];
    pagination: ReturnPagination;
  }> {
    const startDate = startsAt ? new Date(startsAt) : undefined;
    const endDate = endsAt ? new Date(endsAt) : undefined;

    const filter = {
      ...(search !== '' ? { title: { $regex: search, $options: 'i' } } : {}),
      ...(startDate ? { startsAt: { $gte: startDate } } : {}),
      ...(endDate ? { endsAt: { $lte: endDate } } : {}),
    };

    const events = await this.eventModel
      .find(filter)
      .skip((page - 1) * limit)
      .limit(limit);

    const pagination = {
      page,
      limit,
      total: events.length,
      totalPages: Math.ceil(events.length / limit),
    };

    return { events, pagination };
  }
  async getEvent(eventId: string): Promise<EventDocument> {
    const event = await this.eventModel.findById(eventId);

    if (!event) {
      throw new HttpException('Event not found', HttpStatus.NOT_FOUND);
    }

    return event;
  }
  async createEvent(
    data: CreateEventDto,
    userId: string,
  ): Promise<EventDocument> {
    console.log(userId);
    const event = await this.eventModel.create({ ...data, user: userId });
    return event;
  }
  async updateEvent(
    eventId: string,
    data: UpdateEventDto,
  ): Promise<EventDocument> {
    const event = await this.eventModel.findById(eventId);

    if (!event) {
      throw new HttpException('event not found', HttpStatus.NOT_FOUND);
    }

    event.set(data);
    await event.save();

    return event;
  }
  async deleteEvent(eventId: string): Promise<any> {
    const event = await this.eventModel.findById(eventId);

    if (!event) {
      throw new HttpException('event not found', HttpStatus.NOT_FOUND);
    }

    await event.deleteOne();
  }
}
