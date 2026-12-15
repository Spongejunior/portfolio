import { Module } from '@nestjs/common';
import { AdminProfileController, ProfileController } from './profile.controller.js';
import { ProfileService } from './profile.service.js';

@Module({ controllers: [ProfileController, AdminProfileController], providers: [ProfileService] })
export class ProfileModule {}
