import { Controller, Post, Body, UploadedFile, UseInterceptors, Put, Query, Get } from '@nestjs/common';
import { CertificateService } from './certificate.service';
import { IssueCertificatesDto } from './dto/issue-certificates.dto';
import { TransferCertificatesDto } from './dto/transfer-certificates.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { type Express } from 'express';

@Controller('certificates')
export class CertificateController {
  constructor(private readonly certificateService: CertificateService) {}

  @Post('issue-bulk')
  @UseInterceptors(FileInterceptor('file'))
  async issueBulk(
    @Body() dto: IssueCertificatesDto,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.certificateService.issueBulk(dto, file);
  }

  @Put('transfer')
  async transferCertificates(@Body() dto: TransferCertificatesDto) {
    return this.certificateService.transferCertificates(dto);
  }

  @Get('access')
  async accessCertificate(@Query('token') token: string) {
    return this.certificateService.accessCertificate(token);
  }
}
