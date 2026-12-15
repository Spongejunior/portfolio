import { BadRequestException, Injectable } from '@nestjs/common';
import { OrderedCrudService } from '../common/ordered-crud.service.js';
import type { Experience } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateExperienceDto, UpdateExperienceDto } from './experience.dto.js';

@Injectable()
export class ExperienceService extends OrderedCrudService<Experience, CreateExperienceDto, UpdateExperienceDto> {
  constructor(prisma: PrismaService) {
    super(prisma, prisma.experience, {
      label: 'Experience record',
      searchFields: ['title', 'organization', 'department'],
      sortFields: ['title', 'organization', 'startDate', 'updatedAt', 'sortOrder'],
    });
  }

  override async create(dto: CreateExperienceDto) {
    this.assertDates(dto.startDate, dto.endDate);
    return super.create(dto);
  }

  override async update(id: string, dto: UpdateExperienceDto) {
    const current = await this.get(id);
    this.assertDates(dto.startDate ?? current.startDate, dto.endDate === undefined ? current.endDate : dto.endDate);
    return super.update(id, dto);
  }

  private assertDates(start: Date, end?: Date | null) {
    if (end && end < start) throw new BadRequestException('The end date must be after the start date.');
  }
}
