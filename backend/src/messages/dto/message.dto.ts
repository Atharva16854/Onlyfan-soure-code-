import { IsString, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class SendMessageDto {
    @IsString()
    recipientId: string;

    @IsString()
    content: string;

    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(1000)
    @Type(() => Number)
    tipAmount?: number;
}
