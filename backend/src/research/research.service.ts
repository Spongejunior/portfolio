import { Injectable } from '@nestjs/common';
import { OrderedCrudService } from '../common/ordered-crud.service.js';
import type { Research } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateResearchDto, UpdateResearchDto } from './research.dto.js';

@Injectable()
export class ResearchService extends OrderedCrudService<Research, CreateResearchDto, UpdateResearchDto> {
  constructor(prisma: PrismaService) {
    super(prisma, prisma.research, {
      label: 'Research record',
      searchFields: ['title', 'role', 'level'],
      sortFields: ['title', 'role', 'updatedAt', 'sortOrder'],
    });
  }
}
