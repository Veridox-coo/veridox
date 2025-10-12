import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Student {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  email: string;

  @Prop({ required: true, ref: 'Institution' })
  institution: Types.ObjectId;

  @Prop({ required: true })
  walletAddress: string;

  @Prop({ required: true })
  walletPrivateKey: string;

  @Prop({ required: true })
  walletMnemonic: string;
}

export type StudentDocument = Student & Document;
export const StudentSchema = SchemaFactory.createForClass(Student);
