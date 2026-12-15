import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../auth/auth.decorators.js';
import { ContactDto, MessageQueryDto, UpdateMessageDto } from './contact.dto.js';
import { ContactService } from './contact.service.js';

@ApiTags('Public')
@Public()
@Controller('contact')
export class ContactController {
  constructor(private readonly contact: ContactService) {}

  @Post()
  @HttpCode(202)
  @Throttle({ default: { limit: 5, ttl: 60 * 60_000 } })
  async submit(@Body() dto: ContactDto) {
    await this.contact.submit(dto);
    return { message: 'Thank you. Your message has been sent.' };
  }
}

@ApiTags('Admin: messages')
@Controller('admin/messages')
export class AdminMessagesController {
  constructor(private readonly contact: ContactService) {}

  @Get()
  list(@Query() query: MessageQueryDto) {
    return this.contact.list(query);
  }

  @Get(':id')
  get(@Param('id', ParseUUIDPipe) id: string) {
    return this.contact.get(id);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateMessageDto) {
    return this.contact.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.contact.remove(id);
  }
}
