import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/auth.decorators.js';
import { PageQueryDto, ReorderDto } from '../common/pagination.dto.js';
import { CreateCertificationDto, UpdateCertificationDto } from './certifications.dto.js';
import { CertificationsService } from './certifications.service.js';

@ApiTags('Public')
@Public()
@Controller('certifications')
export class CertificationsController {
  constructor(private readonly certifications: CertificationsService) {}

  @Get()
  list() {
    return this.certifications.listPublic();
  }
}

@ApiTags('Admin: certifications')
@Controller('admin/certifications')
export class AdminCertificationsController {
  constructor(private readonly certifications: CertificationsService) {}

  @Get()
  list(@Query() query: PageQueryDto) {
    return this.certifications.list(query);
  }

  @Post()
  create(@Body() dto: CreateCertificationDto) {
    return this.certifications.create(dto);
  }

  @Patch('reorder')
  @HttpCode(204)
  reorder(@Body() dto: ReorderDto) {
    return this.certifications.reorder(dto.ids);
  }

  @Get(':id')
  get(@Param('id', ParseUUIDPipe) id: string) {
    return this.certifications.get(id);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateCertificationDto) {
    return this.certifications.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.certifications.remove(id);
  }
}
