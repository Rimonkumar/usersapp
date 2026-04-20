import { IsString, IsNotEmpty, IsEmail, IsInt, Min } from 'class-validator';


export class CreateUserDto {
  /** User's full name – must be a non-empty string */
  @IsString()
  @IsNotEmpty({ message: 'Name is required' })
  name: string;

  /** User's email – must be a valid email format */
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @IsNotEmpty({ message: 'Email is required' })
  email: string;

  /** User's age – must be an integer >= 18 */
  @IsInt({ message: 'Age must be an integer' })
  @Min(18, { message: 'Age must be at least 18' })
  age: number;
}
