import { BadRequestException, Injectable } from '@nestjs/common';
import { OrderedCrudService } from '../common/ordered-crud.service.js';
import type { Education } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateEducationDto, UpdateEducationDto } from './education.dto.js';

@Injectable()
export class EducationService extends OrderedCrudService<Education, CreateEducationDto, UpdateEducationDto> {
  constructor(prisma: PrismaService) {
    super(prisma, prisma.education, {
      label: 'Education record',
      searchFields: ['qualification', 'institution'],
      sortFields: ['qualification', 'institution', 'startYear', 'updatedAt', 'sortOrder'],
    });
  }

  override async create(dto: CreateEducationDto) {
    this.assertYears(dto.startYear, dto.endYear);
    return super.create(dto);
  }

  override async update(id: string, dto: UpdateEducationDto) {
    const current = await this.get(id);
    this.assertYears(dto.startYear ?? current.startYear, dto.endYear === undefined ? current.endYear : dto.endYear);
    return super.update(id, dto);
  }

  private assertYears(start: number, end?: number | null) {
    if (end && end < start) throw new BadRequestException('The end year must not be before the start year.');
  }
}
