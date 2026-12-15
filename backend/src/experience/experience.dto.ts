import { PartialType } from '@nestjs/swagger';
import { OptionalDate, OptionalText, RequiredDate, RequiredText, TextList } from '../common/validators.js';

export class CreateExperienceDto {
  @RequiredText(160)
  title: string;

  @RequiredText(160)
  organization: string;

  @OptionalText(160)
  department?: string | null;

  @OptionalText(120)
  location?: string | null;

  @RequiredDate()
  startDate: Date;

  /** Leave empty for a current role. */
  @OptionalDate()
  endDate?: Date | null;

  @OptionalText(3000)
  description?: string | null;

  @TextList(20, 400)
  responsibilities?: string[];
}

export class UpdateExperienceDto extends PartialType(CreateExperienceDto, { skipNullProperties: false }) {}
