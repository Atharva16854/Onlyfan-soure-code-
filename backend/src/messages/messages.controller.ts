import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { MessagesService } from './messages.service';
import { SendMessageDto } from './dto/message.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';

@Controller('messages')
@UseGuards(JwtAuthGuard)
export class MessagesController {
    constructor(private messagesService: MessagesService) { }

    @Get('conversations')
    async getConversations(@CurrentUser() user: any) {
        return this.messagesService.getConversations(user.id);
    }

    @Get('conversations/:id')
    async getMessages(
        @CurrentUser() user: any,
        @Param('id') conversationId: string,
        @Query('page') page?: number,
        @Query('limit') limit?: number,
    ) {
        return this.messagesService.getMessages(user.id, conversationId, page, limit);
    }

    @Post()
    async sendMessage(@CurrentUser() user: any, @Body() dto: SendMessageDto) {
        return this.messagesService.sendMessage(user.id, dto);
    }
}
