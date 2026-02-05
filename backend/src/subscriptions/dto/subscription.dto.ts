import { IsString, IsOptional } from 'class-validator';

export class CreateSubscriptionDto {
    @IsString()
    creatorId: string;

    @IsString()
    tierId: string;

    @IsOptional()
    @IsString()
    paymentMethodId?: string;
}

export class CancelSubscriptionDto {
    @IsOptional()
    @IsString()
    reason?: string;
}
