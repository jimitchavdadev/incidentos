import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  MinLength,
} from 'class-validator';
import { ComponentStatus } from '@prisma/client';

export class PublishStatusUpdateDto {
  @IsOptional()
  @IsString()
  incidentId?: string;

  @IsOptional()
  @IsString()
  serviceId?: string;

  @IsString()
  @MinLength(3)
  title!: string;

  @IsString()
  @MinLength(5)
  body!: string;

  @IsEnum(ComponentStatus)
  componentStatus!: ComponentStatus;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}
