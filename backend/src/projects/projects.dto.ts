import { PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { PageQueryDto } from '../common/pagination.dto.js';
import { OptionalDate, OptionalId, OptionalText, OptionalUrl, RequiredText, TextList } from '../common/validators.js';
import { ProjectCategory, ProjectStatus, PublishState } from '../generated/prisma/client.js';

export class ProjectImageDto {
  @IsUUID()
  assetId: string;

  @OptionalText(200)
  caption?: string | null;
}

export class CreateProjectDto {
  @RequiredText(160)
  title: string;

  /** Generated from the title when omitted. */
  @IsOptional()
  @IsString()
  @MaxLength(100)
  @Matches(/^[a-z0-9]+(-[a-z0-9]+)*$/, { message: 'slug may only contain lowercase letters, numbers and hyphens' })
  slug?: string;

  @RequiredText(300)
  shortDescription: string;

  @RequiredText(10_000)
  description: string;

  @OptionalText(120)
  role?: string | null;

  @OptionalText(160)
  organization?: string | null;

  @OptionalText(60)
  period?: string | null;

  @TextList(30, 400)
  objectives?: string[];

  @TextList(30, 400)
  features?: string[];

  @OptionalText(10_000)
  implementation?: string | null;

  @IsEnum(ProjectCategory)
  category: ProjectCategory;

  @IsOptional()
  @IsEnum(ProjectStatus)
  status?: ProjectStatus | null;

  @IsOptional()
  @IsEnum(PublishState)
  publishState?: PublishState;

  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  @OptionalDate()
  projectDate?: Date | null;

  @OptionalUrl()
  githubUrl?: string | null;

  @OptionalUrl()
  demoUrl?: string | null;

  @OptionalUrl()
  docsUrl?: string | null;

  @OptionalId()
  thumbnailId?: string | null;

  /** Technology names. New names are created automatically. */
  @TextList(30, 60)
  technologies?: string[];

  /** The full gallery, in display order. Screenshots left out are deleted. */
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => ProjectImageDto)
  images?: ProjectImageDto[];
}

export class UpdateProjectDto extends PartialType(CreateProjectDto, { skipNullProperties: false }) {}

export class PublicProjectQueryDto extends PageQueryDto {
  @IsOptional()
  @IsEnum(ProjectCategory)
  category?: ProjectCategory;

  /** Technology slug. */
  @IsOptional()
  @IsString()
  @MaxLength(80)
  technology?: string;

  @IsOptional()
  @Transform(({ value }) => (value === 'true' ? true : value === 'false' ? false : value))
  @IsBoolean()
  featured?: boolean;
}

export class AdminProjectQueryDto extends PublicProjectQueryDto {
  @IsOptional()
  @IsEnum(PublishState)
  publishState?: PublishState;
}
