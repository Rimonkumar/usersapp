import { IsOptional, IsString, IsInt, IsEnum, IsArray, Min, Max, IsBooleanString } from 'class-validator';
import { Type, Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetUsersDto {
  @ApiPropertyOptional({ description: 'Search by name or email' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: 'Minimum age' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minAge?: number;

  @ApiPropertyOptional({ description: 'Maximum age' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Max(150)
  maxAge?: number;

  @ApiPropertyOptional({ description: 'Ages in (comma separated)', type: String })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map((v) => parseInt(v.trim(), 10)).filter((v) => !isNaN(v));
    }
    return value;
  })
  @IsArray()
  @IsInt({ each: true })
  ageIn?: number[];

  @ApiPropertyOptional({ description: 'Ages not in (comma separated)', type: String })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.split(',').map((v) => parseInt(v.trim(), 10)).filter((v) => !isNaN(v));
    }
    return value;
  })
  @IsArray()
  @IsInt({ each: true })
  ageNin?: number[];

  @ApiPropertyOptional({ description: 'Regex pattern for name' })
  @IsOptional()
  @IsString()
  nameRegex?: string;

  @ApiPropertyOptional({ description: 'Filter users with/without phone' })
  @IsOptional()
  @IsBooleanString()
  hasPhone?: string;

  @ApiPropertyOptional({ description: 'Projection fields: basic | admin | custom (e.g. name,email)' })
  @IsOptional()
  @IsString()
  fields?: string;

  @ApiPropertyOptional({ description: 'Page number', default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ description: 'Page size', default: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number = 10;

  @ApiPropertyOptional({ description: 'Field to sort by', default: 'createdAt' })
  @IsOptional()
  @IsString()
  sortBy?: string = 'createdAt';

  @ApiPropertyOptional({ description: 'Sort order', enum: ['asc', 'desc'], default: 'desc' })
  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc' = 'desc';

  @ApiPropertyOptional({ description: 'Filter deleted users', type: String })
  @IsOptional()
  @IsBooleanString()
  isDeleted?: string;

  @ApiPropertyOptional({ description: 'Include deleted records in response', type: String })
  @IsOptional()
  @IsBooleanString()
  includeDeleted?: string;
}
