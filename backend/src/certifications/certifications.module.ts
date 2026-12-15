import { Module } from '@nestjs/common';
import { AdminCertificationsController, CertificationsController } from './certifications.controller.js';
import { CertificationsService } from './certifications.service.js';

@Module({ controllers: [CertificationsController, AdminCertificationsController], providers: [CertificationsService] })
export class CertificationsModule {}
