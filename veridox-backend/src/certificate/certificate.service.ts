import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Certificate, CertificateDocument } from './schemas/certificate.schema';
import { Student, StudentDocument } from '../student/schemas/student.schema';
import { IssueCertificatesDto } from './dto/issue-certificates.dto';
import { TransferCertificatesDto } from './dto/transfer-certificates.dto';
import * as XLSX from 'xlsx';
import { ethers } from 'ethers';
import * as crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { v2 as cloudinaryV2 } from 'cloudinary';
import dotenv from "dotenv";
import { NotificationService } from '../notification/notification.service';
dotenv.config();

cloudinaryV2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

@Injectable()
export class CertificateService {
  // Helper function to convert hex color to rgb array for pdf-lib
  private static hexToRgb(hex: string): [number, number, number] {
    hex = hex.replace('#', '');
    if (hex.length === 3) {
      hex = hex.split('').map(x => x + x).join('');
    }
    const num = parseInt(hex, 16);
    return [
      ((num >> 16) & 255) / 255,
      ((num >> 8) & 255) / 255,
      (num & 255) / 255,
    ];
  }

  async transferCertificates(dto: TransferCertificatesDto) {
    const certificates = await this.certificateModel.find({ _id: { $in: dto.certificateIds } }).populate('student');
    //console.log("Certificates to transfer: ", certificates);
    if (!certificates.length) throw new BadRequestException('No valid certificates found');
    for (const cert of certificates as any) {
      cert.studentOwnershipStatus = 'transferred';
      await cert.save();
      // Encrypt student wallet address with random IV
      if (cert.student && typeof cert.student === 'object' && 'walletAddress' in cert.student) {
        const studentDoc = cert.student as any;
        const keyHex = process.env.WALLET_ENCRYPTION_KEY || 'default_cert_link_key_32_bytes_long_default_hex';
        const key = Buffer.from(keyHex, 'hex');
        const iv = crypto.randomBytes(16);
        const cipher = crypto.createCipheriv('aes-256-ctr', key, iv);
        let encrypted = cipher.update(studentDoc.walletAddress, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        const token = iv.toString('hex') + ':' + encrypted;
        const link = `${process.env.BASE_FE_URL}/certificates/access?token=${token}`;
        // Send link to student via email
        await this.notificationService.sendCertificateTransferEmail(
          studentDoc.email,
          studentDoc.name,
          link,
          cert._id,
        );
      } else {
        // Handle missing student walletAddress
        throw new BadRequestException('Student walletAddress not found for certificate');
      }
    }
    return { message: 'Certificates transferred and links sent to students.' };
  }

  async accessCertificate(token: string) {
  // Decrypt student wallet address using IV from token
  const keyHex = process.env.WALLET_ENCRYPTION_KEY || 'default_cert_link_key_32_bytes_long_default_hex';
  const key = Buffer.from(keyHex, 'hex');
  const [ivHex, encrypted] = token.split(':');
  if (!ivHex || !encrypted) throw new BadRequestException('Invalid token format');
  const iv = Buffer.from(ivHex, 'hex');
  const decipher = crypto.createDecipheriv('aes-256-ctr', key, iv);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  const student = await this.studentModel.findOne({ walletAddress: decrypted });
  if (!student) throw new BadRequestException('Student not found');
  const certificate = await this.certificateModel.findOne({ student: student._id, studentOwnershipStatus: 'transferred' })
  .select("-_id batchNumber cloudinaryUrl metaData createdAt");
  return certificate;
  }
  constructor(
    @InjectModel(Certificate.name) private certificateModel: Model<CertificateDocument>,
    @InjectModel(Student.name) private studentModel: Model<StudentDocument>,
    private notificationService: NotificationService,
  ) {}

  async issueBulk(dto: IssueCertificatesDto, file: any) {
    if (!file) throw new BadRequestException('Excel file is required');
    const workbook = XLSX.read(file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet);

    const batchNumber = uuidv4();
    const institutionId = dto.institutionId;
    const results: { student: any; certificate: any }[] = [];

    // Fetch institution and its UI config
    const institution = await this.studentModel.db.model('Institution').findById(institutionId);
    if (!institution) throw new BadRequestException('Institution not found');
    if ( !institution.verified ) throw new BadRequestException('Institution not verified yet');
    const institutionUiConfig = institution?.certificateUiConfig;
    //if (!institutionUiConfig) throw new BadRequestException('Institution certificate UI config not set. Please configure it first.');

    // Default UI config values
    const defaultUiConfig = {
      backgroundColor: '#FFFFFF',
      borderColor: '#003366',
      borderWidth: 2,
      titleFont: 'Helvetica',
      titleFontSize: 28,
      titleColor: '#003366',
      bodyFont: 'Helvetica',
      bodyFontSize: 14,
      bodyColor: '#000000',
      logoUrl: '',
      signatureUrl: '',
      sealUrl: '',
      footerText: '',
      footerFont: 'Helvetica',
      footerFontSize: 12,
      footerColor: '#003366',
    };

    for (const row of rows) {
      // Extract student and certificate details from row
      const { name, email, ...certificateDetails } = row as any;
      // Merge institution config with defaults
      const uiConfig = { ...defaultUiConfig, ...institutionUiConfig };

      // Generate wallet for student
      const wallet = ethers.Wallet.createRandom();

      // Create student record
      const student = new this.studentModel({
        name,
        email,
        institution: institutionId,
        walletAddress: wallet.address,
        walletPrivateKey: wallet.privateKey,
        walletMnemonic: wallet.mnemonic ? wallet.mnemonic.phrase : '',
      });
      await student.save();

      // Generate PDF certificate using institution UI config
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([600, 400]);
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      // Background
      const bgColor = uiConfig.backgroundColor || defaultUiConfig.backgroundColor;
  page.drawRectangle({ x: 0, y: 0, width: 600, height: 400, color: rgb(...CertificateService.hexToRgb(bgColor)) });
      // Border
      if (uiConfig.borderWidth && uiConfig.borderColor) {
        page.drawRectangle({ x: 10, y: 10, width: 580, height: 380, borderColor: rgb(...CertificateService.hexToRgb(uiConfig.borderColor)), borderWidth: uiConfig.borderWidth });
      }
      // Title
      page.drawText('Certificate of Achievement', {
        x: 50,
        y: 350,
        size: uiConfig.titleFontSize || defaultUiConfig.titleFontSize,
        font,
        color: rgb(...CertificateService.hexToRgb(uiConfig.titleColor || defaultUiConfig.titleColor)),
      });
      // Student name
      page.drawText(`Awarded to: ${name}`, {
        x: 50,
        y: 300,
        size: 20,
        font,
        color: rgb(...CertificateService.hexToRgb(uiConfig.bodyColor || defaultUiConfig.bodyColor)),
      });
      // Email
      page.drawText(`Email: ${email}`, {
        x: 50,
        y: 270,
        size: 14,
        font,
        color: rgb(...CertificateService.hexToRgb(uiConfig.bodyColor || defaultUiConfig.bodyColor)),
      });
      // Institution
      page.drawText(`Institution: ${institutionId}`, {
        x: 50,
        y: 240,
        size: 14,
        font,
        color: rgb(...CertificateService.hexToRgb(uiConfig.bodyColor || defaultUiConfig.bodyColor)),
      });
      // More details
      let yPos = 210;
      for (const [key, value] of Object.entries(certificateDetails)) {
        page.drawText(`${key}: ${value}`, {
          x: 50,
          y: yPos,
          size: 12,
          font,
          color: rgb(...CertificateService.hexToRgb(uiConfig.bodyColor || defaultUiConfig.bodyColor)),
        });
        yPos -= 20;
      }
      // Optionally, embed logo, signature, seal, footer (skipped for brevity)

      const pdfBytes = await pdfDoc.save();



      // Hash certificate PDF
      const certificateHash = crypto.createHash('sha256').update(pdfBytes).digest('hex');

      // Upload PDF to Cloudinary
      const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinaryV2.uploader.upload_stream({
          resource_type: 'auto',
          public_id: `certificate/${batchNumber}/${student._id}.pdf`,
          format: 'pdf',
        }, (error, result) => {
          if (error) return reject(error);
          resolve(result);
        });
        stream.write(Buffer.from(pdfBytes));
        stream.end();
      });
      const cloudinaryUrl = uploadResult && (uploadResult as any).secure_url ? (uploadResult as any).secure_url : '';

      // Create certificate record
      const certificate = new this.certificateModel({
        batchNumber,
        student: student._id,
        institution: institutionId,
        certificateHash,
        cloudinaryUrl,
        uiConfig,
        metaData: certificateDetails,
        studentOwnershipStatus: 'pending',
      });
      await certificate.save();

      results.push({ student: student._id, certificate: certificate._id });
    }

    return { message: 'Certificates issued', batchNumber, results };
  }
}
