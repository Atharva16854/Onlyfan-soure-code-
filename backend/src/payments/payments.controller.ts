import { Controller, Post, Get, Body, Query, UseGuards } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { SendTipDto, UnlockPostDto, RequestPayoutDto } from './dto/payment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
    constructor(private paymentsService: PaymentsService) { }

    @Post('tip')
    async sendTip(@CurrentUser() user: any, @Body() dto: SendTipDto) {
        return this.paymentsService.sendTip(user.id, dto);
    }

    @Post('unlock')
    async unlockPost(@CurrentUser() user: any, @Body() dto: UnlockPostDto) {
        return this.paymentsService.unlockPost(user.id, dto);
    }

    @Post('payout')
    @UseGuards(RolesGuard)
    @Roles(UserRole.CREATOR)
    async requestPayout(@CurrentUser() user: any, @Body() dto: RequestPayoutDto) {
        return this.paymentsService.requestPayout(user.id, dto);
    }

    @Get('payouts')
    @UseGuards(RolesGuard)
    @Roles(UserRole.CREATOR)
    async getPayoutHistory(
        @CurrentUser() user: any,
        @Query('page') page?: number,
        @Query('limit') limit?: number,
    ) {
        return this.paymentsService.getPayoutHistory(user.id, page, limit);
    }
}
