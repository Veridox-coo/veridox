import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Institution {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  type: string;

  @Prop({ required: true })
  accreditationNumber: string;

  @Prop({ required: true })
  accreditingBody: string;

  @Prop({ required: true })
  country: string;

  @Prop({ required: true })
  state: string;

  @Prop({ required: true })
  city: string;

  @Prop({ required: true })
  website: string;

  @Prop({ required: true, unique: true })
  officialEmail: string;

  @Prop({ required: true })
  accreditationCertificateUrl: string;

  @Prop({ required: true })
  certificateOfIncorporationUrl: string;

  @Prop({ required: true })
  letterOfAuthorizationUrl: string;

  @Prop({ required: true })
  logoUrl: string;

    @Prop({
      type: {
        backgroundColor: String,
        borderColor: String,
        borderWidth: Number,
        titleFont: String,
        titleFontSize: Number,
        titleColor: String,
        bodyFont: String,
        bodyFontSize: Number,
        bodyColor: String,
        logoUrl: String,
        signatureUrl: String,
        sealUrl: String,
        footerText: String,
        footerFont: String,
        footerFontSize: Number,
        footerColor: String,
      },
      required: false,
      default: null,
    })
    certificateUiConfig?: {
      backgroundColor?: string;
      borderColor?: string;
      borderWidth?: number;
      titleFont?: string;
      titleFontSize?: number;
      titleColor?: string;
      bodyFont?: string;
      bodyFontSize?: number;
      bodyColor?: string;
      logoUrl?: string;
      signatureUrl?: string;
      sealUrl?: string;
      footerText?: string;
      footerFont?: string;
      footerFontSize?: number;
      footerColor?: string;
    };

  @Prop({ default: false })
  verified: boolean;

    @Prop()
    walletAddress?: string;

    @Prop()
    walletPrivateKey?: string;

    @Prop()
    walletMnemonic?: string;

  @Prop({ default: false })
  emailVerified: boolean

    @Prop()
    loginToken?: string;

    @Prop()
    loginTokenExpires?: Date;

    @Prop()
    verificationToken?: string;
}

export type InstitutionDocument = Institution & Document;
export const InstitutionSchema = SchemaFactory.createForClass(Institution);
