import { IsNumber, IsString, IsArray } from 'class-validator';

export class CreateOrderDto {
    @IsString()
    customerId: string;

    @IsNumber()
    total: number;

    @IsArray()
    items: string[];
}