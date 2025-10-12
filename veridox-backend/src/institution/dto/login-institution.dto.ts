import { IsEmail, IsString, IsNotEmpty } from 'class-validator';

export class LoginInstitutionDto {
  @IsEmail()
  @IsNotEmpty()
  officialEmail: string;

  @IsString()
  @IsNotEmpty()
  password: string;
}
