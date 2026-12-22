import { Type } from "class-transformer";
import { IsString, IsNotEmpty, IsNumber, Min, IsDateString, IsArray, ValidateNested, } from "class-validator"

class CreateTicketCategoryDto {

    @IsString()
    @IsNotEmpty()
    title: string

    @Type(() => Number)
    @IsNumber()
    @Min(0)
    price: number;

    @Type(() => Number)
    @IsNumber()
    @Min(0)
    capacity: number;

    @Type(() => Number)
    @IsNumber()
    @Min(0)
    availableStock: number
}

export class CreateEventDto {

    @IsString()
    @IsNotEmpty()
    title: string;

    @IsString()
    @IsNotEmpty()
    description: string;

    @IsString()
    @IsNotEmpty()
    location: string;

    @IsDateString()
    startsAt: string;

    @IsDateString()
    endsAt: string;

    @IsArray()
    @ValidateNested({each: true})
    @Type(() => CreateTicketCategoryDto)
    ticketCategories: CreateTicketCategoryDto[];
}