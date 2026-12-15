import { PartialType } from '@nestjs/swagger';
import { OptionalText, OptionalUrl, RequiredText, TextList } from '../common/validators.js';

export class CreateResearchDto {
  @RequiredText(400)
  title: string;

  @RequiredText(120)
  role: string;

  /** For example "PhD Research". */
  @OptionalText(80)
  level?: string | null;

  @OptionalText(60)
  period?: string | null;

  @OptionalText(5000)
  description?: string | null;

  @TextList(20, 400)
  responsibilities?: string[];

  @OptionalUrl()
  url?: string | null;
}

export class UpdateResearchDto extends PartialType(CreateResearchDto, { skipNullProperties: false }) {}
