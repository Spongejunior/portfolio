import { Module } from '@nestjs/common';
import { MailModule } from '../mail/mail.module.js';
import { AdminMessagesController, ContactController } from './contact.controller.js';
import { ContactService } from './contact.service.js';

@Module({
  imports: [MailModule],
  controllers: [ContactController, AdminMessagesController],
  providers: [ContactService],
})
export class ContactModule {}
