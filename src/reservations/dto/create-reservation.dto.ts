import { IsInt, IsMongoId, Min } from 'class-validator';

export class CreateReservationDto {
  @IsMongoId()
  event: string;

  @IsMongoId()
  ticketCategory: string;

  @IsInt()
  @Min(1)
  quantity: number;
}
