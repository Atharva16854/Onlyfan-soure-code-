import { Controller, Get, Post, Query, Param, UseGuards } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
    constructor(private notificationsService: NotificationsService) { }

    @Get()
    async getNotifications(
        @CurrentUser() user: any,
        @Query('page') page?: number,
        @Query('limit') limit?: number,
    ) {
        return this.notificationsService.getNotifications(user.id, page, limit);
    }

    @Post('read')
    async markAllAsRead(@CurrentUser() user: any) {
        return this.notificationsService.markAsRead(user.id);
    }

    @Post(':id/read')
    async markAsRead(@CurrentUser() user: any, @Param('id') id: string) {
        return this.notificationsService.markAsRead(user.id, id);
    }
}
