import { IsOptional, IsString, IsNumber } from 'class-validator';

export class CertificateUiConfigDto {
  @IsOptional()
  @IsString()
  backgroundColor?: string;

  @IsOptional()
  @IsString()
  borderColor?: string;

  @IsOptional()
  @IsNumber()
  borderWidth?: number;

  @IsOptional()
  @IsString()
  titleFont?: string;

  @IsOptional()
  @IsNumber()
  titleFontSize?: number;

  @IsOptional()
  @IsString()
  titleColor?: string;

  @IsOptional()
  @IsString()
  bodyFont?: string;

  @IsOptional()
  @IsNumber()
  bodyFontSize?: number;

  @IsOptional()
  @IsString()
  bodyColor?: string;

  @IsOptional()
  @IsString()
  logoUrl?: string;

  @IsOptional()
  @IsString()
  signatureUrl?: string;

  @IsOptional()
  @IsString()
  sealUrl?: string;

  @IsOptional()
  @IsString()
  footerText?: string;

  @IsOptional()
  @IsString()
  footerFont?: string;

  @IsOptional()
  @IsNumber()
  footerFontSize?: number;

  @IsOptional()
  @IsString()
  footerColor?: string;
}
