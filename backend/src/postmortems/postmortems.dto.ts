import {
  IsArray,
  IsDateString,
  IsEnum,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { ActionStatus, PostmortemStatus } from '@prisma/client';

export class UpsertPostmortemDto {
  @IsString()
  incidentId!: string;

  @IsOptional()
  @IsEnum(PostmortemStatus)
  status?: PostmortemStatus;

  @IsString()
  @MinLength(3)
  rootCause!: string;

  @IsString()
  @MinLength(3)
  impactSummary!: string;

  @IsOptional()
  @IsString()
  detectionGap?: string;

  @IsOptional()
  @IsArray()
  fiveWhys?: string[];

  @IsOptional()
  @IsString()
  lessonsLearned?: string;
}

export class CreateActionItemDto {
  @IsString()
  @MinLength(3)
  title!: string;

  @IsString()
  ownerId!: string;

  @IsOptional()
  @IsString()
  priority?: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}

export class UpdateActionStatusDto {
  @IsEnum(ActionStatus)
  status!: ActionStatus;
}
