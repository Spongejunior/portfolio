import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { RequiredText } from '../common/validators.js';
import { TechnologiesService } from './technologies.service.js';

export class RenameTechnologyDto {
  @RequiredText(60)
  name: string;
}

@ApiTags('Admin: technologies')
@Controller('admin/technologies')
export class TechnologiesController {
  constructor(private readonly technologies: TechnologiesService) {}

  @Get()
  list() {
    return this.technologies.list();
  }

  @Patch(':id')
  rename(@Param('id', ParseUUIDPipe) id: string, @Body() dto: RenameTechnologyDto) {
    return this.technologies.rename(id, dto.name);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.technologies.remove(id);
  }
}
