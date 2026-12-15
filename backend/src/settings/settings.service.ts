import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { UpdateSettingsDto } from './settings.dto.js';

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) {}

  async get() {
    const settings = await this.prisma.siteSetting.findUnique({ where: { id: 1 } });
    if (!settings) throw new NotFoundException('Settings have not been set up. Run the seed command.');
    return settings;
  }

  async getPublic() {
    const { notificationEmail: _private, ...settings } = await this.get();
    return settings;
  }

  async update(dto: UpdateSettingsDto) {
    await this.get();
    return this.prisma.siteSetting.update({ where: { id: 1 }, data: { ...dto } });
  }
}
