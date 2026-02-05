import { IsString, IsNumber, IsOptional, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class SendTipDto {
    @IsString()
    creatorId: string;

    @IsNumber()
    @Min(1)
    @Max(1000)
    @Type(() => Number)
    amount: number;

    @IsOptional()
    @IsString()
    message?: string;
}

export class UnlockPostDto {
    @IsString()
    postId: string;
}

export class RequestPayoutDto {
    @IsNumber()
    @Min(20)
    @Type(() => Number)
    amount: number;
}
