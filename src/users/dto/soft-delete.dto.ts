import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SoftDeleteDto {
  @ApiProperty({ example: 'Admin', description: 'Who is performing the deletion' })
  @IsString()
  @IsNotEmpty()
  deletedBy: string;

  @ApiProperty({ example: 'Inactive user', description: 'Reason for deletion' })
  @IsString()
  @IsNotEmpty()
  deleteReason: string;
}
