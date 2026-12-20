import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { IncidentRole, IncidentStatus, Severity, TimelineKind } from '@prisma/client';

export class CreateIncidentDto {
  @IsString()
  @MinLength(3)
  title!: string;

  @IsOptional()
  @IsString()
  summary?: string;

  @IsEnum(Severity)
  severity!: Severity;

  @IsString()
  serviceId!: string;

  @IsOptional()
  @IsString()
  impactScope?: string;

  @IsOptional()
  @IsString()
  commanderId?: string;
}

export class UpdateIncidentStatusDto {
  @IsEnum(IncidentStatus)
  status!: IncidentStatus;

  @IsOptional()
  @IsString()
  note?: string;
}

export class AssignRoleDto {
  @IsString()
  userId!: string;

  @IsEnum(IncidentRole)
  role!: IncidentRole;
}

export class CreateTimelineEntryDto {
  @IsOptional()
  @IsEnum(TimelineKind)
  kind?: TimelineKind;

  @IsString()
  @MinLength(1)
  message!: string;

  @IsOptional()
  @IsBoolean()
  pinned?: boolean;
}
