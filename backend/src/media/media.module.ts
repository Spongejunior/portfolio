import { Global, Module } from '@nestjs/common';
import { MediaController } from './media.controller.js';
import { MediaService } from './media.service.js';
import { StorageService } from './storage.service.js';

@Global()
@Module({ controllers: [MediaController], providers: [MediaService, StorageService], exports: [MediaService] })
export class MediaModule {}
