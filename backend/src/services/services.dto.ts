import { IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { ComponentStatus, ServiceTier } from '@prisma/client';

export class CreateServiceDto {
  @IsString()
  @MinLength(2)
  slug!: string;

  @IsString()
  @MinLength(2)
  name!: string;

  @IsOptional()
  @IsEnum(ServiceTier)
  tier?: ServiceTier;

  @IsString()
  @MinLength(2)
  ownerTeam!: string;

  @IsOptional()
  @IsString()
  description?: string;
}

export class UpdateServiceStatusDto {
  @IsEnum(ComponentStatus)
  status!: ComponentStatus;
}
