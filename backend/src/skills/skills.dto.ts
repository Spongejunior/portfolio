import { PartialType } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { OptionalText, RequiredText } from '../common/validators.js';
import { Proficiency } from '../generated/prisma/client.js';

export class CreateSkillCategoryDto {
  @RequiredText(80)
  name: string;

  /** Icon key used by the frontend. */
  @OptionalText(40)
  icon?: string | null;
}

export class UpdateSkillCategoryDto extends PartialType(CreateSkillCategoryDto, { skipNullProperties: false }) {}

export class CreateSkillDto {
  @RequiredText(80)
  name: string;

  @IsUUID()
  categoryId: string;

  /** Left empty unless the owner sets it. */
  @IsOptional()
  @IsEnum(Proficiency)
  proficiency?: Proficiency | null;
}

export class UpdateSkillDto extends PartialType(CreateSkillDto, { skipNullProperties: false }) {}
