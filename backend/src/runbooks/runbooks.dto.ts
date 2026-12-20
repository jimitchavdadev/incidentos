import {
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { Severity } from '@prisma/client';

export class CreateRunbookDto {
  @IsString()
  @MinLength(3)
  title!: string;

  @IsString()
  @MinLength(2)
  slug!: string;

  @IsOptional()
  @IsString()
  summary?: string;

  @IsOptional()
  @IsString()
  serviceId?: string;

  @IsOptional()
  @IsEnum(Severity)
  severityFilter?: Severity;

  @IsArray()
  steps!: Array<{
    id: string;
    title: string;
    command?: string;
    expectedOutcome: string;
  }>;
}

export class ToggleRunbookStepDto {
  @IsString()
  stepId!: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
