import { Injectable } from '@nestjs/common';
import { applyOrder, nextOrder } from '../common/ordered-crud.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateSkillCategoryDto, CreateSkillDto, UpdateSkillCategoryDto, UpdateSkillDto } from './skills.dto.js';

@Injectable()
export class SkillsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Categories in display order, each with its skills. */
  listGrouped() {
    return this.prisma.skillCategory.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      select: {
        id: true,
        name: true,
        icon: true,
        skills: {
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
          select: { id: true, name: true, proficiency: true, categoryId: true },
        },
      },
    });
  }

  async createCategory(dto: CreateSkillCategoryDto) {
    return this.prisma.skillCategory.create({
      data: { ...dto, sortOrder: await nextOrder(this.prisma.skillCategory) },
    });
  }

  updateCategory(id: string, dto: UpdateSkillCategoryDto) {
    return this.prisma.skillCategory.update({ where: { id }, data: { ...dto } });
  }

  /** Also deletes the skills inside the category. */
  async removeCategory(id: string): Promise<void> {
    await this.prisma.skillCategory.delete({ where: { id } });
  }

  reorderCategories(ids: string[]): Promise<void> {
    return applyOrder(this.prisma, this.prisma.skillCategory, ids);
  }

  async createSkill(dto: CreateSkillDto) {
    return this.prisma.skill.create({
      data: { ...dto, sortOrder: await nextOrder(this.prisma.skill, { categoryId: dto.categoryId }) },
    });
  }

  updateSkill(id: string, dto: UpdateSkillDto) {
    return this.prisma.skill.update({ where: { id }, data: { ...dto } });
  }

  async removeSkill(id: string): Promise<void> {
    await this.prisma.skill.delete({ where: { id } });
  }

  reorderSkills(ids: string[]): Promise<void> {
    return applyOrder(this.prisma, this.prisma.skill, ids);
  }
}
