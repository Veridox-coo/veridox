import { IsString, IsNotEmpty, IsEmail, IsUrl, IsOptional, ValidateNested, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class CreateInstitutionDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsString()
  @IsNotEmpty()
  accreditationNumber: string;

  @IsString()
  @IsNotEmpty()
  accreditingBody: string;

  @IsString()
  @IsNotEmpty()
  country: string;

  @IsString()
  @IsNotEmpty()
  state: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsUrl()
  @IsNotEmpty()
  website: string;

  @IsEmail()
  @IsNotEmpty()
  officialEmail: string;

  @IsUrl()
  @IsNotEmpty()
  accreditationCertificateUrl: string;

  @IsUrl()
  @IsNotEmpty()
  certificateOfIncorporationUrl: string;

  @IsUrl()
  @IsNotEmpty()
  letterOfAuthorizationUrl: string;

  @IsUrl()
  @IsNotEmpty()
  logoUrl: string;
}


export class VerifyInstitutionDto {
  @IsString()
  @IsNotEmpty()
  id: string;
}
