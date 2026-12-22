import { Body, Controller, Get, Post } from "@nestjs/common";
import { EventService } from "./event.service.js";
import { EventDocument } from "./event.schema.js";
import { CreateEventDto } from "./dto/create-event.dto.js";

@Controller('events')

export class EventController{
    constructor(private readonly eventService: EventService) {}

    @Get()
    async getEvent(): Promise<any>{
        const events = await this.eventService.getEvents()

        return {
            success: true,
            message: "Events fetched successfully",
            data: events
        }
    }

    @Post()
    async createEvent(@Body() data: CreateEventDto): Promise<any>{
        const event = await this.eventService.createEvent(data)

        return {
            success: true,
            message: "Event created successfully",
            data: event
        }
    }
}