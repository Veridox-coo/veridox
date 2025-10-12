import { IsArray, IsString } from 'class-validator';

export class TransferCertificatesDto {
  @IsArray()
  certificateIds: string[];
}
