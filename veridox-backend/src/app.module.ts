
import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { InstitutionModule } from './institution/institution.module';
import { NotificationModule } from './notification/notification.module';
import { MongooseModule } from '@nestjs/mongoose';
import dotenv from "dotenv"
import { AdminModule } from './admin/admin.module';
import { Certificate } from 'crypto';
import { CertificateModule } from './certificate/certificate.module';

dotenv.config();

console.log("Connection string:",process.env.MONGODB_URI )

@Module({
  imports: [
  MongooseModule.forRoot(process.env.MONGODB_URI as string),
    InstitutionModule,
    NotificationModule,
    AdminModule,
    CertificateModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
