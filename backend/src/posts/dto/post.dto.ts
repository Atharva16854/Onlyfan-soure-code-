import { IsString, IsOptional, IsEnum, IsNumber, IsBoolean, IsDateString, IsArray, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { PostVisibility } from '@prisma/client';

export class CreatePostDto {
    @IsOptional()
    @IsString()
    content?: string;

    @IsOptional()
    @IsEnum(PostVisibility)
    visibility?: PostVisibility;

    @IsOptional()
    @IsString()
    requiredTierId?: string;

    @IsOptional()
    @IsNumber()
    @Min(0)
    @Type(() => Number)
    ppvPrice?: number;

    @IsOptional()
    @IsBoolean()
    isPinned?: boolean;

    @IsOptional()
    @IsDateString()
    scheduledAt?: string;

    @IsOptional()
    @IsArray()
    @IsString({ each: true })
    mediaIds?: string[];
}

export class UpdatePostDto {
    @IsOptional()
    @IsString()
    content?: string;

    @IsOptional()
    @IsEnum(PostVisibility)
    visibility?: PostVisibility;

    @IsOptional()
    @IsBoolean()
    isPinned?: boolean;
}
