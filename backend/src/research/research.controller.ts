import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/auth.decorators.js';
import { PageQueryDto, ReorderDto } from '../common/pagination.dto.js';
import { CreateResearchDto, UpdateResearchDto } from './research.dto.js';
import { ResearchService } from './research.service.js';

@ApiTags('Public')
@Public()
@Controller('research')
export class ResearchController {
  constructor(private readonly research: ResearchService) {}

  @Get()
  list() {
    return this.research.listPublic();
  }
}

@ApiTags('Admin: research')
@Controller('admin/research')
export class AdminResearchController {
  constructor(private readonly research: ResearchService) {}

  @Get()
  list(@Query() query: PageQueryDto) {
    return this.research.list(query);
  }

  @Post()
  create(@Body() dto: CreateResearchDto) {
    return this.research.create(dto);
  }

  @Patch('reorder')
  @HttpCode(204)
  reorder(@Body() dto: ReorderDto) {
    return this.research.reorder(dto.ids);
  }

  @Get(':id')
  get(@Param('id', ParseUUIDPipe) id: string) {
    return this.research.get(id);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateResearchDto) {
    return this.research.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.research.remove(id);
  }
}
