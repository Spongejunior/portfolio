import { PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEmail, IsEnum, Matches, MaxLength, ValidateIf } from 'class-validator';
import { OptionalText, RequiredText } from '../common/validators.js';
import { ThemeMode } from '../generated/prisma/client.js';

class SettingsFields {
  @RequiredText(80)
  siteTitle: string;

  @RequiredText(120)
  seoTitle: string;

  @RequiredText(320)
  seoDescription: string;

  @Matches(/^#[0-9a-fA-F]{6}$/, { message: 'accentColor must be a hex colour such as #1d4ed8' })
  accentColor: string;

  @IsEnum(ThemeMode)
  defaultTheme: ThemeMode;

  @IsBoolean()
  allowThemeToggle: boolean;

  @OptionalText(80)
  heroGreeting?: string | null;

  /** Replaces the name in the hero when set. */
  @OptionalText(120)
  heroHeading?: string | null;

  /** Replaces the profile summary in the hero when set. */
  @OptionalText(1000)
  heroText?: string | null;

  /** Receives contact form notifications. Uses the profile email when empty. */
  @Transform(({ value }) => (value === '' ? null : value))
  @ValidateIf((_object, value) => value !== null && value !== undefined)
  @IsEmail()
  @MaxLength(254)
  notificationEmail?: string | null;
}

export class UpdateSettingsDto extends PartialType(SettingsFields, { skipNullProperties: false }) {}
