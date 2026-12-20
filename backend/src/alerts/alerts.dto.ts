import {
  IsBoolean,
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { AlertSource, AlertStatus, Severity } from '@prisma/client';

export class IngestAlertDto {
  @IsOptional()
  @IsString()
  fingerprint?: string;

  @IsOptional()
  @IsEnum(AlertSource)
  source?: AlertSource;

  @IsString()
  @MinLength(3)
  title!: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(Severity)
  severity!: Severity;

  @IsString()
  serviceSlug!: string;

  @IsOptional()
  @IsObject()
  labels?: Record<string, string>;

  @IsOptional()
  @IsBoolean()
  autoEscalate?: boolean;
}

export class UpdateAlertStatusDto {
  @IsEnum(AlertStatus)
  status!: AlertStatus;
}

export class PromoteAlertDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsEnum(Severity)
  severity?: Severity;
}
