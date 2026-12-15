import { Injectable } from '@nestjs/common';
import { OrderedCrudService } from '../common/ordered-crud.service.js';
import { MediaPurpose, type Certification } from '../generated/prisma/client.js';
import { assetSelect, MediaService } from '../media/media.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateCertificationDto, UpdateCertificationDto } from './certifications.dto.js';

@Injectable()
export class CertificationsService extends OrderedCrudService<
  Certification,
  CreateCertificationDto,
  UpdateCertificationDto
> {
  constructor(
    prisma: PrismaService,
    private readonly media: MediaService,
  ) {
    super(prisma, prisma.certification, {
      label: 'Certification',
      searchFields: ['title', 'issuer'],
      sortFields: ['title', 'issuer', 'issueDate', 'updatedAt', 'sortOrder'],
      include: { asset: assetSelect },
    });
  }

  override async create(dto: CreateCertificationDto) {
    await this.media.assertUsable([dto.assetId], MediaPurpose.CERTIFICATE);
    return super.create(dto);
  }

  override async update(id: string, dto: UpdateCertificationDto) {
    const before = await this.get(id);
    await this.media.assertUsable([dto.assetId], MediaPurpose.CERTIFICATE);
    const updated = await super.update(id, dto);
    await this.media.releaseUnused([before.assetId]);
    return updated;
  }

  override async remove(id: string) {
    const before = await this.get(id);
    await super.remove(id);
    await this.media.releaseUnused([before.assetId]);
  }
}
