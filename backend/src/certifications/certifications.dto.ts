import { PartialType } from '@nestjs/swagger';
import { OptionalDate, OptionalId, OptionalText, OptionalUrl, RequiredText } from '../common/validators.js';

export class CreateCertificationDto {
  @RequiredText(200)
  title: string;

  @OptionalText(160)
  issuer?: string | null;

  @OptionalDate()
  issueDate?: Date | null;

  @OptionalText(2000)
  description?: string | null;

  @OptionalUrl()
  credentialUrl?: string | null;

  /** Uploaded certificate image or PDF. */
  @OptionalId()
  assetId?: string | null;
}

export class UpdateCertificationDto extends PartialType(CreateCertificationDto, { skipNullProperties: false }) {}
