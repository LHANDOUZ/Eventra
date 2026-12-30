import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export enum ReservationStatus {
  CONFIRMED = 'confirmed',
  CANCELLED = 'cancelled',
}

@Schema({ timestamps: true })
export class Reservation {
  @Prop({ required: true })
  event: Types.ObjectId;

  @Prop({ required: true })
  ticketCategory: Types.ObjectId;

  @Prop({ required: true })
  quantity: number;

  @Prop({
    type: String,
    enum: ReservationStatus,
    default: ReservationStatus.CONFIRMED,
  })
  status: ReservationStatus;

  @Prop()
  cancelledAt?: Date;

  @Prop({ required: true })
  user: string;
}

export type ReservationDocument = HydratedDocument<Reservation>;

export const ReservationSchema = SchemaFactory.createForClass(Reservation);
