import { Controller, Get, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('users')
export class UsersController {
    constructor(private usersService: UsersService) { }

    @Get('me')
    @UseGuards(JwtAuthGuard)
    async getMe(@CurrentUser() user: any) {
        return this.usersService.findById(user.id);
    }

    @Patch('me')
    @UseGuards(JwtAuthGuard)
    async updateMe(@CurrentUser() user: any, @Body() dto: UpdateUserDto) {
        return this.usersService.updateProfile(user.id, dto);
    }

    @Get('me/subscriptions')
    @UseGuards(JwtAuthGuard)
    async getMySubscriptions(@CurrentUser() user: any) {
        return this.usersService.getSubscriptions(user.id);
    }

    @Get('me/payments')
    @UseGuards(JwtAuthGuard)
    async getMyPayments(
        @CurrentUser() user: any,
        @Query('page') page?: number,
        @Query('limit') limit?: number,
    ) {
        return this.usersService.getPaymentHistory(user.id, page, limit);
    }

    @Get(':username')
    async getUserByUsername(@Param('username') username: string) {
        return this.usersService.findByUsername(username);
    }
}
