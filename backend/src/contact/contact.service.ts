import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { runInBackground } from '../common/background.js';
import { paginated } from '../common/pagination.dto.js';
import { EmailStatus, type ContactMessage, type Prisma } from '../generated/prisma/client.js';
import { MailService } from '../mail/mail.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { ContactDto, MessageQueryDto, UpdateMessageDto } from './contact.dto.js';

const MIN_FILL_TIME_MS = 2000;

@Injectable()
export class ContactService {
  private readonly logger = new Logger(ContactService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mail: MailService,
  ) {}

  async submit(dto: ContactDto): Promise<void> {
    // Pretend success so a bot does not learn which field gave it away.
    if (dto.companyWebsite) return;
    if (dto.elapsedMs < MIN_FILL_TIME_MS) {
      throw new BadRequestException('That was very quick. Please wait a moment and send again.');
    }
    const { name, email, subject, message } = dto;
    const saved = await this.prisma.contactMessage.create({ data: { name, email, subject, message } });
    // The message is already safe in the database, so the visitor does not wait for the email.
    runInBackground(this.notify(saved));
  }

  async list(query: MessageQueryDto) {
    const search = query.search?.trim();
    const contains = { contains: search, mode: 'insensitive' as const };
    const where: Prisma.ContactMessageWhereInput = {
      isArchived: query.view === 'archived',
      isRead: query.view === 'unread' ? false : undefined,
      OR: search ? [{ name: contains }, { email: contains }, { subject: contains }, { message: contains }] : undefined,
    };
    const [data, total] = await Promise.all([
      this.prisma.contactMessage.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      this.prisma.contactMessage.count({ where }),
    ]);
    return paginated(data, total, query);
  }

  get(id: string) {
    return this.prisma.contactMessage.findUniqueOrThrow({ where: { id } });
  }

  update(id: string, dto: UpdateMessageDto) {
    return this.prisma.contactMessage.update({ where: { id }, data: { ...dto } });
  }

  async remove(id: string): Promise<void> {
    await this.prisma.contactMessage.delete({ where: { id } });
  }

  private async notify(message: ContactMessage) {
    let emailStatus: EmailStatus = EmailStatus.NOT_CONFIGURED;
    try {
      if (this.mail.configured) {
        const [settings, profile] = await Promise.all([
          this.prisma.siteSetting.findUnique({ where: { id: 1 }, select: { notificationEmail: true } }),
          this.prisma.profile.findUnique({ where: { id: 1 }, select: { email: true } }),
        ]);
        const to = settings?.notificationEmail ?? profile?.email;
        if (!to) throw new Error('No recipient address is set');
        await this.mail.send({
          to,
          replyTo: message.email,
          subject: `Portfolio message: ${message.subject}`,
          text: `From: ${message.name} <${message.email}>\nSubject: ${message.subject}\n\n${message.message}\n`,
        });
        emailStatus = EmailStatus.SENT;
      }
    } catch (error) {
      emailStatus = EmailStatus.FAILED;
      this.logger.error(`Email for message ${message.id} failed: ${String(error)}`);
    }
    // updateMany: the message may have been deleted in the meantime.
    await this.prisma.contactMessage
      .updateMany({ where: { id: message.id }, data: { emailStatus } })
      .catch((error: unknown) => this.logger.error(`Could not store email status: ${String(error)}`));
  }
}
