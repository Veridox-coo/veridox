import { IsString, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

export class IssueCertificatesDto {
  @IsString()
  @IsNotEmpty()
  institutionId: string;

  // The uploaded Excel file will be handled via multipart/form-data
}
