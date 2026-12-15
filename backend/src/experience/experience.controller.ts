import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/auth.decorators.js';
import { PageQueryDto, ReorderDto } from '../common/pagination.dto.js';
import { CreateExperienceDto, UpdateExperienceDto } from './experience.dto.js';
import { ExperienceService } from './experience.service.js';

@ApiTags('Public')
@Public()
@Controller('experience')
export class ExperienceController {
  constructor(private readonly experience: ExperienceService) {}

  @Get()
  list() {
    return this.experience.listPublic();
  }
}

@ApiTags('Admin: experience')
@Controller('admin/experience')
export class AdminExperienceController {
  constructor(private readonly experience: ExperienceService) {}

  @Get()
  list(@Query() query: PageQueryDto) {
    return this.experience.list(query);
  }

  @Post()
  create(@Body() dto: CreateExperienceDto) {
    return this.experience.create(dto);
  }

  @Patch('reorder')
  @HttpCode(204)
  reorder(@Body() dto: ReorderDto) {
    return this.experience.reorder(dto.ids);
  }

  @Get(':id')
  get(@Param('id', ParseUUIDPipe) id: string) {
    return this.experience.get(id);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateExperienceDto) {
    return this.experience.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.experience.remove(id);
  }
}
