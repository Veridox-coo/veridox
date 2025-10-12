import { IsEmail, IsNotEmpty } from 'class-validator';

export class RequestLoginLinkDto {
  @IsEmail()
  @IsNotEmpty()
  officialEmail: string;
}
