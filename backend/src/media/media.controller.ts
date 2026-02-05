import { Controller, Get, Post, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { MediaService } from './media.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@Controller('media')
export class MediaController {
    constructor(private mediaService: MediaService) { }

    @Post('initiate-upload')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CREATOR)
    async initiateUpload(
        @CurrentUser() user: any,
        @Body() body: { type: 'IMAGE' | 'VIDEO'; filename: string },
    ) {
        return this.mediaService.initiateUpload(user.id, body.type, body.filename);
    }

    @Post(':id/complete')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CREATOR)
    async completeUpload(
        @Param('id') id: string,
        @Body() body: { cdnUrl: string; metadata?: Record<string, any> },
    ) {
        return this.mediaService.completeUpload(id, body.cdnUrl, body.metadata);
    }

    @Get(':id/signed-url')
    @UseGuards(JwtAuthGuard)
    async getSignedUrl(@Param('id') id: string, @CurrentUser() user: any) {
        return this.mediaService.getSignedUrl(id, user.id);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CREATOR)
    async deleteMedia(@Param('id') id: string, @CurrentUser() user: any) {
        return this.mediaService.deleteMedia(id, user.id);
    }
}
