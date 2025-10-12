// ...existing code...

import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import * as dotenv from 'dotenv';
dotenv.config();

@Injectable()
export class NotificationService {

    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS,
      },
    });

  // ...existing code...
  async sendInstitutionVerificationEmail(email: string, institutionName: string, verificationLink: string) {
    // Setup transporter using Gmail

    const mailOptions = {
      from: process.env.GMAIL_USER,
      to: email,
      subject: 'Verify your institution email',
      html: `<p>Dear ${institutionName},</p>
        <p>Thank you for onboarding on our platform. Please verify your official institution email to activate your account.</p>
        <p><b>Institution Name:</b> ${institutionName}</p>
        <p><a href="${verificationLink}">Click here to verify your email</a></p>
        <p>If you did not request this, please ignore this email.</p>
        <p>Best regards,<br/>Veridox Team</p>`
    };

    try {
      await this.transporter.sendMail(mailOptions);
      return true;
    } catch (error) {
      console.error('Error sending verification email:', error);
      return false;
    }
  }

  async sendInstitutionLoginLink(email: string, institutionName: string, loginLink: string) {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS,
      },
    });
    const mailOptions = {
      from: process.env.GMAIL_USER,
      to: email,
      subject: 'Your institution login link',
      html: `<p>Dear ${institutionName},</p>
        <p>Click the link below to login to your institution portal. This link will expire in 15 minutes.</p>
        <p><a href="${loginLink}">Login to your portal</a></p>
        <p>If you did not request this, please ignore this email.</p>
        <p>Best regards,<br/>Veridox Team</p>`
    };
    try {
      await transporter.sendMail(mailOptions);
      return true;
    } catch (error) {
      console.error('Error sending login link:', error);
      return false;
    }
  }

  async sendInstitutionVerifiedEmail(email: string, institutionName: string) {
   
    const mailOptions = {
      from: process.env.GMAIL_USER,
      to: email,
      subject: 'Institution Verified - You Can Issue Certificates',
      html: `<p>Dear ${institutionName},</p>
        <p>Your institution has been verified. You can now start issuing certificates on the platform.</p>
        <p>Best regards,<br/>Veridox Team</p>`
    };
    try {
      await this.transporter.sendMail(mailOptions);
      return true;
    } catch (error) {
      console.error('Error sending verified notification:', error);
      return false;
    }
  }

  async sendCertificateTransferEmail(email: string, name: string, link: string, certificateId: string) {
    // You can use nodemailer or any mail provider here
    const subject = 'Your Certificate is Ready';
    const html = `<p>Dear ${name},</p>
      <p>Your certificate is ready. You can access it securely using the link below:</p>
      <p><a href="${link}">${link}</a></p>
      <p>Certificate ID: ${certificateId}</p>
      <p>If you did not request this, please ignore this email.</p>`;
     try {
      const mailOptions = {
        from: process.env.GMAIL_USER,
        to: email,
        subject: subject,
        html:html
      };
     // console.log("Sending email to:", email, "with link:", link);
      console.log("Mail options:", mailOptions);
      await this.transporter.sendMail(mailOptions);
      return true;
    } catch (error) {
      console.error('Error sending verified notification:', error);
      return false;
    }
  }
  
}
