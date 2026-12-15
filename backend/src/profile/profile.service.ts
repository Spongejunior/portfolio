import { Injectable, NotFoundException } from '@nestjs/common';
import { MediaPurpose } from '../generated/prisma/client.js';
import { assetSelect, MediaService } from '../media/media.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { UpdateProfileDto } from './profile.dto.js';

const include = { photo: assetSelect, cv: assetSelect };

@Injectable()
export class ProfileService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly media: MediaService,
  ) {}

  async get() {
    const profile = await this.prisma.profile.findUnique({ where: { id: 1 }, include });
    if (!profile) throw new NotFoundException('Profile has not been set up. Run the seed command.');
    return profile;
  }

  async update(dto: UpdateProfileDto) {
    const before = await this.get();
    await this.media.assertUsable([dto.photoId], MediaPurpose.PROFILE_PICTURE);
    await this.media.assertUsable([dto.cvId], MediaPurpose.CV);
    const profile = await this.prisma.profile.update({ where: { id: 1 }, data: { ...dto }, include });
    await this.media.releaseUnused([before.photoId, before.cvId]);
    return profile;
  }
}
