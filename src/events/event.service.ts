import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Event, EventDocument } from './event.schema.js';
import { Model } from 'mongoose';

@Injectable()
export class EventService {
  constructor(
    @InjectModel(Event.name)
    private readonly eventModel: Model<EventDocument>,
  ) {}
  async getEvents(): Promise<EventDocument[]> {
    const events = await this.eventModel.find();
    return events;
  }
  async getEvent(eventId: string): Promise<EventDocument> {
    const event = await this.eventModel.findById(eventId);

    if (!event) {
      throw new HttpException('Event not found', HttpStatus.NOT_FOUND);
    }

    return event;
  }
  async createEvent(data: any): Promise<EventDocument> {
    const event = await this.eventModel.create(data);
    return event;
  }
  async updateEvent(eventId: string, data: any): Promise<EventDocument> {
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
