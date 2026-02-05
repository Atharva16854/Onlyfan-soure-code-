import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { CreatorsService } from './creators.service';
import { CreateCreatorProfileDto, UpdateCreatorProfileDto, CreateSubscriptionTierDto, UpdateSubscriptionTierDto } from './dto/creator.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@Controller('creators')
export class CreatorsController {
    constructor(private creatorsService: CreatorsService) { }

    @Get('search')
    async searchCreators(
        @Query('q') query?: string,
        @Query('page') page?: number,
        @Query('limit') limit?: number,
    ) {
        return this.creatorsService.searchCreators(query, page, limit);
    }

    @Post('apply')
    @UseGuards(JwtAuthGuard)
    async applyForCreator(@CurrentUser() user: any, @Body() dto: CreateCreatorProfileDto) {
        return this.creatorsService.applyForCreator(user.id, dto);
    }

    @Get('profile')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CREATOR)
    async getMyCreatorProfile(@CurrentUser() user: any) {
        return this.creatorsService.getCreatorProfile(user.creatorProfile.id);
    }

    @Patch('profile')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CREATOR)
    async updateMyCreatorProfile(@CurrentUser() user: any, @Body() dto: UpdateCreatorProfileDto) {
        return this.creatorsService.updateCreatorProfile(user.id, dto);
    }

    @Get('earnings')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CREATOR)
    async getEarnings(@CurrentUser() user: any) {
        return this.creatorsService.getEarnings(user.id);
    }

    @Post('tiers')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CREATOR)
    async createSubscriptionTier(@CurrentUser() user: any, @Body() dto: CreateSubscriptionTierDto) {
        return this.creatorsService.createSubscriptionTier(user.id, dto);
    }

    @Patch('tiers/:id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CREATOR)
    async updateSubscriptionTier(
        @CurrentUser() user: any,
        @Param('id') tierId: string,
        @Body() dto: UpdateSubscriptionTierDto,
    ) {
        return this.creatorsService.updateSubscriptionTier(user.id, tierId, dto);
    }

    @Get(':username')
    async getCreatorByUsername(@Param('username') username: string) {
        return this.creatorsService.getCreatorByUsername(username);
    }
}
