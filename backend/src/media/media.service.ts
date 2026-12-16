import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { fileTypeFromBuffer } from 'file-type';
import { runInBackground } from '../common/background.js';
import { slugify } from '../common/slug.js';
import { MediaPurpose, type Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { StorageService } from './storage.service.js';

const MB = 1024 * 1024;
export const MAX_IMAGE_BYTES = 5 * MB;
export const MAX_PDF_BYTES = 10 * MB;
const ORPHAN_AGE_MS = 24 * 60 * 60 * 1000;
const PDF = 'application/pdf';
const IMAGES = ['image/jpeg', 'image/png', 'image/webp', 'image/avif'];
const IMAGE_RULE = { types: IMAGES, label: 'a JPG, PNG, WebP or AVIF image' };

const RULES: Record<MediaPurpose, { types: string[]; label: string }> = {
  PROJECT_THUMBNAIL: IMAGE_RULE,
  PROJECT_SCREENSHOT: IMAGE_RULE,
  PROFILE_PICTURE: IMAGE_RULE,
  CV: { types: [PDF], label: 'a PDF' },
  CERTIFICATE: { types: [...IMAGES, PDF], label: 'a JPG, PNG, WebP, AVIF or PDF file' },
};

/** The asset fields that are safe and useful to return to clients. */
export const assetSelect = {
  select: { id: true, url: true, mimeType: true, width: true, height: true, originalName: true, bytes: true },
} satisfies { select: Prisma.MediaAssetSelect };

const UNUSED: Prisma.MediaAssetWhereInput = {
  profilePhoto: null,
  profileCv: null,
  projectThumbnail: null,
  projectImage: null,
  certification: null,
};

type AssetIds = (string | null | undefined)[];

@Injectable()
export class MediaService {
  private readonly logger = new Logger(MediaService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: StorageService,
  ) {}

  async upload(file: Express.Multer.File | undefined, purpose: MediaPurpose) {
    if (!file?.buffer.length) throw new BadRequestException('Choose a file to upload.');

    // The type is read from the file's contents; the browser's claim and the extension are ignored.
    const detected = await fileTypeFromBuffer(file.buffer);
    if (!detected || !RULES[purpose].types.includes(detected.mime)) {
      throw new BadRequestException(`This file type is not supported. Please upload ${RULES[purpose].label}.`);
    }
    const isImage = detected.mime !== PDF;
    const limit = isImage ? MAX_IMAGE_BYTES : MAX_PDF_BYTES;
    if (file.size > limit) throw new BadRequestException(`File is too large. The limit is ${limit / MB} MB.`);

    runInBackground(this.removeOrphans());

    // Multer decodes multipart file names as latin1.
    const originalName = Buffer.from(file.originalname, 'latin1').toString('utf8').slice(0, 200);
    const baseName = slugify(originalName.replace(/\.[^.]*$/, '')) || 'file';
    const stored = await this.storage.save(file.buffer, { extension: detected.ext, isImage, baseName });
    try {
      return await this.prisma.mediaAsset.create({
        data: { ...stored, mimeType: detected.mime, bytes: file.size, originalName, purpose },
        ...assetSelect,
      });
    } catch (error) {
      await this.storage.remove(stored).catch(() => undefined);
      throw error;
    }
  }

  /** Confirms that uploaded files exist and were uploaded for this purpose. */
  async assertUsable(ids: AssetIds, purpose: MediaPurpose): Promise<void> {
    const wanted = [...new Set(ids.filter((id): id is string => Boolean(id)))];
    if (!wanted.length) return;
    const found = await this.prisma.mediaAsset.count({ where: { id: { in: wanted }, purpose } });
    if (found !== wanted.length) throw new BadRequestException('An uploaded file is missing. Please upload it again.');
  }

  /** Deletes files that a changed or deleted record has stopped using. Files still in use are kept. */
  async releaseUnused(ids: AssetIds): Promise<void> {
    const candidates = ids.filter((id): id is string => Boolean(id));
    if (candidates.length) await this.removeWhere({ ...UNUSED, id: { in: candidates } });
  }

  /** Removes uploads that were never attached to a record, e.g. when a form was abandoned. */
  private async removeOrphans() {
    try {
      await this.removeWhere({ ...UNUSED, createdAt: { lt: new Date(Date.now() - ORPHAN_AGE_MS) } });
    } catch (error) {
      this.logger.warn(`Orphan clean-up failed: ${String(error)}`);
    }
  }

  private async removeWhere(where: Prisma.MediaAssetWhereInput) {
    for (const asset of await this.prisma.mediaAsset.findMany({ where, take: 50 })) {
      try {
        await this.storage.remove(asset);
        await this.prisma.mediaAsset.deleteMany({ where: { id: asset.id } });
      } catch (error) {
        // The row is kept, so a later clean-up retries it.
        this.logger.warn(`Could not delete file ${asset.id}: ${String(error)}`);
      }
    }
  }
}
