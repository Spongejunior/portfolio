import path from 'node:path';
import { Body, Controller, Get, NotFoundException, Param, Post, Res, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBody, ApiConsumes, ApiExcludeEndpoint, ApiTags } from '@nestjs/swagger';
import { IsEnum } from 'class-validator';
import type { Response } from 'express';
import { Public } from '../auth/auth.decorators.js';
import { MediaPurpose } from '../generated/prisma/client.js';
import { MAX_FILE_BYTES, MediaService } from './media.service.js';
import { LOCAL_UPLOAD_DIR } from './storage.service.js';

export class UploadDto {
  @IsEnum(MediaPurpose)
  purpose: MediaPurpose;
}

@ApiTags('Admin: media')
@Controller()
export class MediaController {
  constructor(private readonly media: MediaService) {}

  /** Uploads one file. Attach the returned id to a record to keep it. */
  @Post('admin/media')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        purpose: { type: 'string', enum: Object.values(MediaPurpose) },
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_FILE_BYTES, files: 1, fields: 5 } }))
  upload(@Body() dto: UploadDto, @UploadedFile() file?: Express.Multer.File) {
    return this.media.upload(file, dto.purpose);
  }

  /** Serves development uploads. Production files are served by Vercel Blob. */
  @Public()
  @ApiExcludeEndpoint()
  @Get('files/:name')
  localFile(@Param('name') name: string, @Res() response: Response) {
    if (!/^[0-9a-f-]{36}\.(jpg|png|webp|avif|pdf)$/.test(name)) throw new NotFoundException();
    response.sendFile(path.join(LOCAL_UPLOAD_DIR, name), { maxAge: '1d' }, (error) => {
      if (error && !response.headersSent) response.status(404).json({ statusCode: 404, message: 'File not found' });
    });
  }
}
