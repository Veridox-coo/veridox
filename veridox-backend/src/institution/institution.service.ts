import { Injectable, BadRequestException } from '@nestjs/common';
import { generateInstitutionJwt } from '../utils/jwt';
import * as crypto from 'crypto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Institution, InstitutionDocument } from './schemas/institution.schema';
import { CreateInstitutionDto } from './dto/create-institution.dto';
import { NotificationService } from '../notification/notification.service';
import { createInstitutionWallet  }  from '../utils/wallet';

@Injectable()
export class InstitutionService {
  constructor(
    @InjectModel(Institution.name) private institutionModel: Model<InstitutionDocument>,
    private readonly notificationService: NotificationService,
  ) {}

  async setCertificateUiConfig(id: string, dto: any) {
    const institution = await this.institutionModel.findById(id);
    if (!institution) throw new BadRequestException('Institution not found');
    institution.certificateUiConfig = dto;
    await institution.save();
    return { message: 'Certificate UI config updated.' };
  }

  async adminVerifyInstitution(id: string) {
    const institution = await this.institutionModel.findById(id);
    if (!institution) throw new BadRequestException('Institution not found');
    if (institution.verified) return { message: 'Institution already verified.' };
console.log("Institution id: ", institution);
    // Generate wallet
    const wallet = await createInstitutionWallet();
    // Encrypt private key
    const encryptionKey = process.env.WALLET_ENCRYPTION_KEY || 'Bx567J/Mge4HQzzR+CBdc7+PmcwziwPE674v+YVeeGw=';
    // Convert hex string to 32-byte buffer
const key = Buffer.from(encryptionKey, 'hex');

// Create a new random IV
const iv = crypto.randomBytes(16);

// Encrypt private key
const cipher = crypto.createCipheriv('aes-256-ctr', key, iv);
let encrypted = cipher.update(wallet.privateKey, 'utf8', 'hex');
encrypted += cipher.final('hex');

// Combine IV + ciphertext
const encryptedPrivateKey = iv.toString('hex') + ':' + encrypted;

    institution.verified = true;
    institution.walletAddress = wallet.address;
    institution.walletPrivateKey = encryptedPrivateKey;
    institution.walletMnemonic = wallet.mnemonic;
    await institution.save();

    // Send notification email
    await this.notificationService.sendInstitutionVerifiedEmail(
      institution.officialEmail,
      institution.name,
    );

    return { message: 'Institution verified and wallet created.' };
  }

  async onboard(createInstitutionDto: CreateInstitutionDto) {
    // Check for existing institution by email or name
    const exists = await this.institutionModel.findOne({
      $or: [
        { officialEmail: createInstitutionDto.officialEmail },
        { name: createInstitutionDto.name },
      ],
    });
    if (exists) throw new BadRequestException('Institution already exists');


      // Generate verification token
      const crypto = require('crypto');
      const verificationToken = crypto.randomBytes(32).toString('hex');

      // Save institution with token
      const institution = new this.institutionModel({
        ...createInstitutionDto,
        verified: false,
        verificationToken,
      });
      await institution.save();

      // Prepare verification link
      const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
      const verificationLink = `${baseUrl}/institutions/verify-email?token=${verificationToken}`;

      // Send verification email with link
      await this.notificationService.sendInstitutionVerificationEmail(
        institution.officialEmail,
        institution.name,
        verificationLink,
      );

      return { message: 'Institution onboarded. Verification email sent.' };
  }
  async verifyEmail(token: string) {
    const institution = await this.institutionModel.findOne({ verificationToken: token });
    if (!institution) {
      throw new BadRequestException('Invalid or expired verification token');
    }
    institution.emailVerified = true;
    institution.verificationToken = undefined;
    await institution.save();
    return { message: 'Email verified successfully.' };
    }

    async requestLoginLink(officialEmail: string) {
      const institution = await this.institutionModel.findOne({ officialEmail });
      if (!institution) throw new BadRequestException('Institution not found');
      if (!institution.emailVerified) throw new BadRequestException('Email not verified');
      // Generate login token
      const loginToken = crypto.randomBytes(32).toString('hex');
      institution.loginToken = loginToken;
      institution.loginTokenExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 min expiry
      await institution.save();
      // Send login link
      const baseUrl = process.env.BASE_FE_URL || 'http://localhost:3000';
      const loginLink = `${baseUrl}/institutions/login-with-token?token=${loginToken}`;
      await this.notificationService.sendInstitutionLoginLink(
        institution.officialEmail,
        institution.name,
        loginLink,
      );
      return { message: 'Login link sent to email.' };
    }

    async loginWithToken(token: string) {
      const institution = await this.institutionModel.findOne({ loginToken: token });
      if (!institution || !institution.loginTokenExpires || institution.loginTokenExpires < new Date()) {
        throw new BadRequestException('Invalid or expired login token');
      }
      // Clear token after use
      institution.loginToken = undefined;
      institution.loginTokenExpires = undefined;
      await institution.save();
    // Generate JWT token
    const payload = {
      id: institution._id,
      email: institution.officialEmail,
      name: institution.name,
      type: institution.type,
      verified: institution.verified,
      emailVerified: institution.emailVerified,
    };
  const jwtToken = generateInstitutionJwt(payload);
  return { token: jwtToken, institution: payload };
  }
}
