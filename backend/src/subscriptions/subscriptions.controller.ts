import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { SubscriptionsService } from './subscriptions.service';
import { CreateSubscriptionDto } from './dto/subscription.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@Controller('subscriptions')
@UseGuards(JwtAuthGuard)
export class SubscriptionsController {
    constructor(private subscriptionsService: SubscriptionsService) { }

    @Post()
    async subscribe(@CurrentUser() user: any, @Body() dto: CreateSubscriptionDto) {
        return this.subscriptionsService.subscribe(user.id, dto);
    }

    @Get('my')
    async getMySubscriptions(@CurrentUser() user: any) {
        return this.subscriptionsService.getUserSubscriptions(user.id);
    }

    @Get('subscribers')
    @UseGuards(RolesGuard)
    @Roles(UserRole.CREATOR)
    async getMySubscribers(
        @CurrentUser() user: any,
        @Query('page') page?: number,
        @Query('limit') limit?: number,
    ) {
        return this.subscriptionsService.getCreatorSubscribers(user.id, page, limit);
    }

    @Get('check/:creatorId')
    async checkSubscription(@CurrentUser() user: any, @Param('creatorId') creatorId: string) {
        return this.subscriptionsService.getSubscription(user.id, creatorId);
    }

    @Delete(':id')
    async cancelSubscription(@CurrentUser() user: any, @Param('id') id: string) {
        return this.subscriptionsService.cancelSubscription(user.id, id);
    }
}
