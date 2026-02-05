import { IsString, IsOptional, IsNumber, IsBoolean, IsArray, Min, Max } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateCreatorProfileDto {
    @IsOptional()
    @IsString()
    bio?: string;

    @IsOptional()
    @IsString()
    bannerUrl?: string;
}

export class UpdateCreatorProfileDto {
    @IsOptional()
    @IsString()
    bio?: string;

    @IsOptional()
    @IsString()
    bannerUrl?: string;
}

export class CreateSubscriptionTierDto {
    @IsString()
    name: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsNumber()
    @Min(0)
    @Max(500)
    @Type(() => Number)
    priceMonthly: number;

    @IsOptional()
    @IsBoolean()
    isFree?: boolean;

    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(30)
    trialDays?: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(100)
    discountPercent?: number;

    @IsOptional()
    @IsArray()
    benefits?: string[];
}

export class UpdateSubscriptionTierDto {
    @IsOptional()
    @IsString()
    name?: string;

    @IsOptional()
    @IsString()
    description?: string;

    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(500)
    priceMonthly?: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(30)
    trialDays?: number;

    @IsOptional()
    @IsNumber()
    @Min(0)
    @Max(100)
    discountPercent?: number;

    @IsOptional()
    @IsArray()
    benefits?: string[];

    @IsOptional()
    @IsBoolean()
    isActive?: boolean;
}
