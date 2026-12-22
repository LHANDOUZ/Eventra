import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Event , EventDocument } from "./event.schema.js";
import { Model } from "mongoose";

@Injectable()

export class EventService {

    constructor( 
        @InjectModel(Event.name) 
        private readonly eventModel: Model<EventDocument>
    ) {}
    async getEvents() : Promise<EventDocument[]> {
        const events = await this.eventModel.find()
        return events
    }
    async createEvent(data: any) : Promise<EventDocument> {
        const event = await this.eventModel.create(data)
        return event
    }
}