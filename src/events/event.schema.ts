import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type EventDocument = HydratedDocument<Event>;

@Schema({ _id: true })
export class TicketCategory {
  declare _id: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true, min: 0 })
  price: number;

  @Prop({ required: true, min: 0 })
  capacity: number;

  @Prop({ required: true, min: 0 })
  availableStock: number;
}

export const TicketCategorySchema =
  SchemaFactory.createForClass(TicketCategory);

@Schema()
export class Event {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  location: string;

  @Prop({ required: true })
  startsAt: Date;

  @Prop({ required: true })
  endsAt: Date;

  @Prop({ type: [TicketCategorySchema], default: [] })
  ticketCategories: TicketCategory[];

  @Prop({ required: true })
  user: string;
}

export const EventSchema = SchemaFactory.createForClass(Event);
