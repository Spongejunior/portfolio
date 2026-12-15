import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/auth.decorators.js';
import { ReorderDto } from '../common/pagination.dto.js';
import { CreateSkillCategoryDto, CreateSkillDto, UpdateSkillCategoryDto, UpdateSkillDto } from './skills.dto.js';
import { SkillsService } from './skills.service.js';

@ApiTags('Public')
@Public()
@Controller('skills')
export class SkillsController {
  constructor(private readonly skills: SkillsService) {}

  @Get()
  list() {
    return this.skills.listGrouped();
  }
}

@ApiTags('Admin: skills')
@Controller('admin/skills')
export class AdminSkillsController {
  constructor(private readonly skills: SkillsService) {}

  @Get()
  list() {
    return this.skills.listGrouped();
  }

  @Post()
  create(@Body() dto: CreateSkillDto) {
    return this.skills.createSkill(dto);
  }

  @Patch('reorder')
  @HttpCode(204)
  reorder(@Body() dto: ReorderDto) {
    return this.skills.reorderSkills(dto.ids);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateSkillDto) {
    return this.skills.updateSkill(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.skills.removeSkill(id);
  }
}

@ApiTags('Admin: skills')
@Controller('admin/skill-categories')
export class AdminSkillCategoriesController {
  constructor(private readonly skills: SkillsService) {}

  @Post()
  create(@Body() dto: CreateSkillCategoryDto) {
    return this.skills.createCategory(dto);
  }

  @Patch('reorder')
  @HttpCode(204)
  reorder(@Body() dto: ReorderDto) {
    return this.skills.reorderCategories(dto.ids);
  }

  @Patch(':id')
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateSkillCategoryDto) {
    return this.skills.updateCategory(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.skills.removeCategory(id);
  }
}
