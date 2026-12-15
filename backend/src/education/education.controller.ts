import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/auth.decorators.js';
import { PageQueryDto, ReorderDto } from '../common/pagination.dto.js';
import { CreateEducationDto, UpdateEducationDto } from './education.dto.js';
import { EducationService } from './education.service.js';

@ApiTags('Public')
@Public()
@Controller('education')
export class EducationController {
  constructor(private readonly education: EducationService) {}

  @Get()
  list() {
    return this.education.listPublic();
  }
}

@ApiTags('Admin: education')
@Controller('admin/education')
export class AdminEducationController {
  constructor(private readonly education: EducationService) {}

  @Get()
  list(@Query() query: PageQueryDto) {
    return this.education.list(query);
  }

  @Post()
  create(@Body() dto: CreateEducationDto) {
    return this.education.create(dto);
  }

  @Patch('reorder')
  @HttpCode(204)
  reorder(@Body() dto: ReorderDto) {
    return this.education.reorder(dto.ids);
  }

  @Get(':id')
  get(@Param('id', ParseUUIDPipe) id: string) {
    return this.education.get(id);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateEducationDto) {
    return this.education.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.education.remove(id);
  }
}
