import { PartialType } from '@nestjs/swagger';
import { ArrayNotEmpty, IsEmail, MaxLength } from 'class-validator';
import { OptionalId, OptionalPhone, OptionalText, OptionalUrl, RequiredText, TextList } from '../common/validators.js';

class ProfileFields {
  @RequiredText(100)
  fullName: string;

  @TextList(8, 80)
  @ArrayNotEmpty()
  titles: string[];

  @RequiredText(1000)
  summary: string;

  @RequiredText(6000)
  about: string;

  @TextList(12, 200)
  highlights: string[];

  @IsEmail()
  @MaxLength(254)
  email: string;

  @OptionalPhone()
  phone?: string | null;

  @OptionalPhone()
  altPhone?: string | null;

  /** Shown as a WhatsApp button when set. */
  @OptionalPhone()
  whatsapp?: string | null;

  @OptionalText(120)
  location?: string | null;

  @OptionalUrl()
  githubUrl?: string | null;

  @OptionalUrl()
  linkedinUrl?: string | null;

  @OptionalId()
  photoId?: string | null;

  @OptionalId()
  cvId?: string | null;
}

export class UpdateProfileDto extends PartialType(ProfileFields, { skipNullProperties: false }) {}
