import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { Inject, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { del, put } from '@vercel/blob';
import { imageSize } from 'image-size';
import { ENV } from '../config/env.token.js';
import type { Env } from '../config/env.js';
import { StorageProvider } from '../generated/prisma/client.js';

export const LOCAL_UPLOAD_DIR = path.resolve('uploads');

interface IncomingFile {
  extension: string;
  mimeType: string;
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

/** Size of an image as it is displayed, which lets pages reserve the right space for it. */
function dimensions(buffer: Buffer): Pick<StoredFile, 'width' | 'height'> {
  try {
    const { width, height, orientation = 1 } = imageSize(buffer);
    // Orientations 5 to 8 are photos stored on their side.
    return orientation >= 5 ? { width: height, height: width } : { width, height };
  } catch {
    return { width: null, height: null };
  }
}

/** Vercel Blob when configured. In development only, files fall back to the local disk. */
@Injectable()
export class StorageService {
  constructor(@Inject(ENV) private readonly env: Env) {}

  async save(buffer: Buffer, file: IncomingFile): Promise<StoredFile> {
    const details = {
      resourceType: file.isImage ? 'image' : 'raw',
      ...(file.isImage ? dimensions(buffer) : { width: null, height: null }),
    };
    const token = this.env.BLOB_READ_WRITE_TOKEN;
    if (token) {
      const name = `portfolio/${file.baseName}-${randomUUID().slice(0, 8)}.${file.extension}`;
      const { pathname, url } = await put(name, buffer, { access: 'public', contentType: file.mimeType, token });
      return { provider: StorageProvider.BLOB, publicId: pathname, url, ...details };
    }
    if (this.env.NODE_ENV === 'production') {
      throw new ServiceUnavailableException('File storage is not configured.');
    }
    const name = `${randomUUID()}.${file.extension}`;
    await mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
    await writeFile(path.join(LOCAL_UPLOAD_DIR, name), buffer);
    return { provider: StorageProvider.LOCAL, publicId: name, url: `/api/files/${name}`, ...details };
  }

  async remove(file: Pick<StoredFile, 'provider' | 'publicId'>): Promise<void> {
    if (file.provider === StorageProvider.LOCAL) {
      await rm(path.join(LOCAL_UPLOAD_DIR, path.basename(file.publicId)), { force: true });
      return;
    }
    await del(file.publicId, { token: this.env.BLOB_READ_WRITE_TOKEN });
  }
}
