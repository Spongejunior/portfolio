import { PartialType } from '@nestjs/swagger';
import { IsInt, Max, Min, ValidateIf } from 'class-validator';
import { OptionalText, RequiredText } from '../common/validators.js';

export class CreateEducationDto {
  @RequiredText(200)
  qualification: string;

  @RequiredText(200)
  institution: string;

  @OptionalText(120)
  location?: string | null;

  @IsInt()
  @Min(1950)
  @Max(2100)
  startYear: number;

  @ValidateIf((_object, value) => value !== null && value !== undefined)
  @IsInt()
  @Min(1950)
  @Max(2100)
  endYear?: number | null;

  /** For example "Pending graduation, 21 January 2027". */
  @OptionalText(200)
  note?: string | null;

  @OptionalText(3000)
  description?: string | null;
}

export class UpdateEducationDto extends PartialType(CreateEducationDto, { skipNullProperties: false }) {}
