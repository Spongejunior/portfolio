import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Inject, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary';
import { ENV } from '../config/env.token.js';
import type { Env } from '../config/env.js';
import { StorageProvider } from '../generated/prisma/client.js';

export const LOCAL_UPLOAD_DIR = path.resolve('uploads');

interface IncomingFile {
  extension: string;
  isImage: boolean;
  baseName: string;
}

export interface StoredFile {
  provider: StorageProvider;
  publicId: string;
  resourceType: string;
  url: string;
  width: number | null;
  height: number | null;
}

/** Cloudinary when configured. In development only, files fall back to the local disk. */
@Injectable()
export class StorageService {
  private readonly useCloudinary: boolean;

  constructor(@Inject(ENV) private readonly env: Env) {
    this.useCloudinary = Boolean(env.CLOUDINARY_CLOUD_NAME);
    if (this.useCloudinary) {
      cloudinary.config({
        cloud_name: env.CLOUDINARY_CLOUD_NAME,
        api_key: env.CLOUDINARY_API_KEY,
        api_secret: env.CLOUDINARY_API_SECRET,
        secure: true,
      });
    }
  }

  async save(buffer: Buffer, file: IncomingFile): Promise<StoredFile> {
    if (this.useCloudinary) return this.saveToCloudinary(buffer, file);
    if (this.env.NODE_ENV === 'production') {
      throw new ServiceUnavailableException('File storage is not configured.');
    }
    const name = `${randomUUID()}.${file.extension}`;
    await mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
    await writeFile(path.join(LOCAL_UPLOAD_DIR, name), buffer);
    return {
      provider: StorageProvider.LOCAL,
      publicId: name,
      resourceType: file.isImage ? 'image' : 'raw',
      url: `/api/files/${name}`,
      width: null,
      height: null,
    };
  }

  async remove(file: Pick<StoredFile, 'provider' | 'publicId' | 'resourceType'>): Promise<void> {
    if (file.provider === StorageProvider.LOCAL) {
      await rm(path.join(LOCAL_UPLOAD_DIR, path.basename(file.publicId)), { force: true });
      return;
    }
    const { result } = await cloudinary.uploader.destroy(file.publicId, {
      resource_type: file.resourceType,
      invalidate: true,
    });
    if (result !== 'ok' && result !== 'not found') throw new Error(`Cloudinary deletion failed: ${result}`);
  }

  private async saveToCloudinary(buffer: Buffer, file: IncomingFile): Promise<StoredFile> {
    const id = `portfolio/${file.baseName}-${randomUUID().slice(0, 8)}`;
    const resourceType = file.isImage ? 'image' : 'raw';
    const uploaded = await new Promise<UploadApiResponse>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          // Raw files need the extension in their id to be served with the right type.
          { public_id: file.isImage ? id : `${id}.${file.extension}`, resource_type: resourceType, overwrite: false },
          (error, result) => (result ? resolve(result) : reject(new Error(error?.message ?? 'Upload failed'))),
        )
        .end(buffer);
    });
    return {
      provider: StorageProvider.CLOUDINARY,
      publicId: uploaded.public_id,
      resourceType,
      url: uploaded.secure_url,
      width: uploaded.width ?? null,
      height: uploaded.height ?? null,
    };
  }
}
