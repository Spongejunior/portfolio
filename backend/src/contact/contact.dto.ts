import { Transform } from 'class-transformer';
import { IsBoolean, IsEmail, IsIn, IsInt, IsOptional, IsString, Matches, MaxLength, Min, MinLength } from 'class-validator';
import { PageQueryDto } from '../common/pagination.dto.js';
import { RequiredText } from '../common/validators.js';

const SINGLE_LINE = /^[^\r\n]*$/;

export class ContactDto {
  @RequiredText(100)
  @Matches(SINGLE_LINE)
  name: string;

  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsEmail()
  @MaxLength(254)
  email: string;

  @RequiredText(150)
  @Matches(SINGLE_LINE)
  subject: string;

  @RequiredText(5000)
  @MinLength(10)
  message: string;

  /** Hidden trap field. People never see it; bots tend to fill it in. */
  @IsOptional()
  @IsString()
  @MaxLength(500)
  companyWebsite?: string;

  /** Milliseconds between the form being shown and submitted. */
  @IsInt()
  @Min(0)
  elapsedMs: number;
}

export class MessageQueryDto extends PageQueryDto {
  @IsOptional()
  @IsIn(['inbox', 'unread', 'archived'])
  view: 'inbox' | 'unread' | 'archived' = 'inbox';
}

export class UpdateMessageDto {
  @IsOptional()
  @IsBoolean()
  isRead?: boolean;

  @IsOptional()
  @IsBoolean()
  isArchived?: boolean;
}
