import { applyDecorators } from '@nestjs/common';
import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsDate,
  IsNotEmpty,
  IsString,
  IsUrl,
  IsUUID,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';

const trim = (value: unknown) => (typeof value === 'string' ? value.trim() : value);
const emptyToNull = (value: unknown) => (trim(value) === '' ? null : trim(value));
const toDate = (value: unknown) => {
  const cleaned = emptyToNull(value);
  return typeof cleaned === 'string' ? new Date(cleaned) : cleaned;
};
/** Skips the remaining validators when an optional value is absent or cleared. */
const Nullable = () => ValidateIf((_object, value) => value !== null && value !== undefined);

export const RequiredText = (max: number) =>
  applyDecorators(
    Transform(({ value }) => trim(value)),
    IsString(),
    IsNotEmpty(),
    MaxLength(max),
  );

/** Optional text. An empty string clears the stored value. */
export const OptionalText = (max: number) =>
  applyDecorators(
    Transform(({ value }) => emptyToNull(value)),
    Nullable(),
    IsString(),
    MaxLength(max),
  );

/** Optional link. Only http(s) is accepted, which rules out javascript: URLs. */
export const OptionalUrl = () =>
  applyDecorators(
    Transform(({ value }) => emptyToNull(value)),
    Nullable(),
    MaxLength(500),
    IsUrl(
      { protocols: ['http', 'https'], require_protocol: true },
      { message: '$property must be a full link starting with https://' },
    ),
  );

export const OptionalPhone = () =>
  applyDecorators(
    Transform(({ value }) => emptyToNull(value)),
    Nullable(),
    Matches(/^\+[0-9][0-9 ]{6,19}$/, {
      message: '$property must be in international format, e.g. +265 888 000 000',
    }),
  );

export const OptionalId = () =>
  applyDecorators(
    Transform(({ value }) => emptyToNull(value)),
    Nullable(),
    IsUUID(),
  );

export const RequiredDate = () =>
  applyDecorators(
    Transform(({ value }) => toDate(value)),
    IsDate({ message: '$property must be a valid date' }),
  );

export const OptionalDate = () =>
  applyDecorators(
    Transform(({ value }) => toDate(value)),
    Nullable(),
    IsDate({ message: '$property must be a valid date' }),
  );

/** A list of short lines. Blank lines are dropped. */
export const TextList = (maxItems: number, maxLength: number) =>
  applyDecorators(
    Transform(({ value }) => (Array.isArray(value) ? value.map(trim).filter((item) => item !== '') : value)),
    ValidateIf((_object, value) => value !== undefined),
    IsArray(),
    ArrayMaxSize(maxItems),
    IsString({ each: true }),
    MaxLength(maxLength, { each: true }),
  );
