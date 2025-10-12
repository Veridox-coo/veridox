import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Admin, AdminDocument } from './schemas/admin.schema';
import { RegisterAdminDto } from './dto/register-admin.dto';
import { LoginAdminDto } from './dto/login-admin.dto';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(Admin.name) private adminModel: Model<AdminDocument>,
  ) {}

  async register(dto: RegisterAdminDto) {
    const exists = await this.adminModel.findOne({ email: dto.email });
    if (exists) throw new BadRequestException('Admin already exists');
    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const admin = new this.adminModel({
      ...dto,
      password: hashedPassword,
    });
    await admin.save();
    return { message: 'Admin registered successfully.' };
  }

  async login(dto: LoginAdminDto) {
    const admin = await this.adminModel.findOne({ email: dto.email });
    if (!admin) throw new BadRequestException('Invalid credentials');
    const isMatch = await bcrypt.compare(dto.password, admin.password);
    if (!isMatch) throw new BadRequestException('Invalid credentials');
    const payload = { id: admin._id, email: admin.email, name: admin.name };
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'default_jwt_secret', { expiresIn: '1d' });
    return { token, admin: payload };
  }
}
