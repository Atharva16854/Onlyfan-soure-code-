import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto, UpdatePostDto } from './dto/post.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@Controller('posts')
export class PostsController {
    constructor(private postsService: PostsService) { }

    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CREATOR)
    async createPost(@CurrentUser() user: any, @Body() dto: CreatePostDto) {
        return this.postsService.createPost(user.id, dto);
    }

    @Get('feed')
    @UseGuards(JwtAuthGuard)
    async getFeed(
        @CurrentUser() user: any,
        @Query('page') page?: number,
        @Query('limit') limit?: number,
    ) {
        return this.postsService.getFeed(user.id, page, limit);
    }

    @Get('creator/:creatorId')
    async getCreatorPosts(
        @Param('creatorId') creatorId: string,
        @Query('page') page?: number,
        @Query('limit') limit?: number,
        @CurrentUser() user?: any,
    ) {
        return this.postsService.getCreatorPosts(creatorId, user?.id, page, limit);
    }

    @Get(':id')
    async getPost(@Param('id') id: string, @CurrentUser() user?: any) {
        return this.postsService.getPost(id, user?.id);
    }

    @Post(':id/like')
    @UseGuards(JwtAuthGuard)
    async likePost(@Param('id') id: string, @CurrentUser() user: any) {
        return this.postsService.likePost(id, user.id);
    }

    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(UserRole.CREATOR)
    async deletePost(@Param('id') id: string, @CurrentUser() user: any) {
        return this.postsService.deletePost(id, user.id);
    }
}
