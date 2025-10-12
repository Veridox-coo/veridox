import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true })
export class Certificate {
  @Prop({ required: true })
  batchNumber: string;

  @Prop({ required: true, ref:"Student" })
  student: Types.ObjectId;

  @Prop({ required: true, ref: "Institution" })
  institution: Types.ObjectId;

  @Prop({ required: true })
  certificateHash: string;

  @Prop({ required: true })
  cloudinaryUrl: string;

  @Prop({ required: true, type: MongooseSchema.Types.Mixed })
  uiConfig: Record<string, any>;

  @Prop({ required: true, type: MongooseSchema.Types.Mixed })
  metaData: Record<string, any>;

  @Prop({ default: 'pending', enum: ['pending', 'revoked', 'transferred'] })
  studentOwnershipStatus: string;
}

export type CertificateDocument = Certificate & Document;
export const CertificateSchema = SchemaFactory.createForClass(Certificate);
