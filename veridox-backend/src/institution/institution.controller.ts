
import { Controller, Post, Body, Get, Query, Put, Param } from '@nestjs/common';
import { CertificateUiConfigDto } from './dto/certificate-ui-config.dto';
import { RequestLoginLinkDto } from './dto/request-login-link.dto';
import { InstitutionService } from './institution.service';
import { CreateInstitutionDto, VerifyInstitutionDto } from './dto/create-institution.dto';

@Controller('institutions')
export class InstitutionController {
  constructor(private readonly institutionService: InstitutionService) {}

  @Post('onboard')
  async onboard(@Body() createInstitutionDto: CreateInstitutionDto) {
    return this.institutionService.onboard(createInstitutionDto);
  }

  @Get('verify-email')
  async verifyEmail(@Query('token') token: string) {
    return this.institutionService.verifyEmail(token);
  }

  @Post('request-login-link')
  async requestLoginLink(@Body() dto: RequestLoginLinkDto) {
    return this.institutionService.requestLoginLink(dto.officialEmail);
  }

  @Get('login-with-token')
  async loginWithToken(@Query('token') token: string) {
    return this.institutionService.loginWithToken(token);
  }

  @Post('verify-institution')
  async verifyInstitution(@Body() dto: VerifyInstitutionDto) {
    return this.institutionService.adminVerifyInstitution(dto.id);
  }
  
  @Put(':id/certificate-ui-config')
  async setCertificateUiConfig(
    @Param('id') id: string,
    @Body() dto: CertificateUiConfigDto,
  ) {
    return this.institutionService.setCertificateUiConfig(id, dto);
  }
}
