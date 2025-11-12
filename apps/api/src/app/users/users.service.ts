import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { User, UserDocument, IUser } from './schemas/user.schema';
import {
  RefreshToken,
  RefreshTokenDocument,
} from './schemas/refresh-token.schema';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { PinoLogger } from 'nestjs-pino';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(RefreshToken.name)
    private readonly rtModel: Model<RefreshTokenDocument>,
    private readonly logger: PinoLogger
  ) {
    this.logger.setContext(UsersService.name);
  }

  async create(dto: CreateUserDto): Promise<IUser> {
    const email = dto.email.toLowerCase();
    const exists = await this.userModel.exists({ email }).lean();
    if (exists) {
      this.logger.warn({ email }, 'Attempt to register with existing email');
      throw new ConflictException('Email already in use');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);
    const doc = new this.userModel({
      email,
      passwordHash,
      username: dto.username ?? email.split('@')[0],
      role: dto.role ?? 'user',
    });
    const savedUser = await doc.save();
    const userObj = savedUser.toObject();
    return { ...userObj, id: savedUser._id.toString() };
  }

  async findById(id: string): Promise<IUser | null> {
    if (!Types.ObjectId.isValid(id)) {
      return null;
    }
    const user = await this.userModel.findById(id).lean();
    return user ? { ...user, id: user._id.toString() } : null;
  }

  async findByEmail(email: string): Promise<IUser | null> {
    const user = await this.userModel
      .findOne({ email: email.toLowerCase() })
      .lean();
    return user ? { ...user, id: user._id.toString() } : null;
  }

  async searchByUsername(
    query: string,
    excludeUserId?: string
  ): Promise<Pick<IUser, 'id' | 'username' | 'avatar'>[]> {
    const filter: any = { username: { $regex: query, $options: 'i' } };

    if (excludeUserId) {
      filter._id = { $ne: excludeUserId };
    }

    const users = await this.userModel
      .find(filter)
      .select('username avatar')
      .lean();

    return users.map(u => ({
      id: u._id.toString(),
      username: u.username,
      avatar: u.avatar,
    }));
  }

  async update(id: string, dto: UpdateUserDto): Promise<IUser> {
    const updated = await this.userModel
      .findByIdAndUpdate(id, { $set: dto }, { new: true })
      .lean();
    if (!updated) throw new NotFoundException('User not found');
    return { ...updated, id: updated._id.toString() };
  }

  async changePassword(id: string, newPassword: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      this.logger.warn({ userId: id }, 'Invalid user ID for password change');
      throw new NotFoundException('Invalid user ID');
    }
    const passwordHash = await bcrypt.hash(newPassword, 12);
    const res = await this.userModel.updateOne(
      { _id: id },
      { $set: { passwordHash } }
    );
    if (res.matchedCount === 0) {
      this.logger.warn({ userId: id }, 'User not found for password change');
      throw new NotFoundException('User not found');
    }
  }

  private hashToken(raw: string): string {
    return crypto.createHash('sha256').update(raw).digest('hex');
  }

  async storeRefreshToken(
    userId: string,
    rawToken: string,
    meta?: { deviceId?: string; userAgent?: string; previousToken?: string }
  ) {
    const userObjectId = new Types.ObjectId(userId);

    if (meta?.previousToken) {
      const prevHash = this.hashToken(meta.previousToken);
      await this.rtModel.updateOne(
        {
          user: userObjectId,
          tokenHash: prevHash,
          revokedAt: { $exists: false },
          replacedAt: { $exists: false },
        },
        { $set: { replacedAt: new Date() } }
      );
      this.logger.info({ userId, deviceId: meta.deviceId }, 'Previous refresh token replaced');
    }

    await this.rtModel.create({
      user: userObjectId,
      tokenHash: this.hashToken(rawToken),
      deviceId: meta?.deviceId,
      userAgent: meta?.userAgent,
    });
    this.logger.info({ userId, deviceId: meta?.deviceId }, 'Refresh token stored');
  }

  async isRefreshTokenValid(
    userId: string,
    rawToken: string
  ): Promise<boolean> {
    const userObjectId = new Types.ObjectId(userId);
    const tokenHash = this.hashToken(rawToken);
    const found = await this.rtModel
      .findOne({
        user: userObjectId,
        tokenHash,
        revokedAt: { $exists: false },
        replacedAt: { $exists: false },
      })
      .lean();

    this.logger.info({ userId, isValidToken: found ? true : false }, 'Refresh token validation checked');
    return !!found;
  }

  async revokeRefreshToken(userId: string, rawToken: string): Promise<void> {
    const userObjectId = new Types.ObjectId(userId);
    const tokenHash = this.hashToken(rawToken);
    await this.rtModel.updateOne(
      { user: userObjectId, tokenHash, revokedAt: { $exists: false } },
      { $set: { revokedAt: new Date() } }
    );
  }

  async revokeAllRefreshTokens(userId: string): Promise<void> {
    const userObjectId = new Types.ObjectId(userId);
    await this.rtModel.updateMany(
      { user: userObjectId, revokedAt: { $exists: false } },
      { $set: { revokedAt: new Date() } }
    );
  }

  async uploadAvatar(userId: string, avatarUrl: string): Promise<IUser> {
    this.logger.info({ userId }, 'Avatar updated');
    return this.userModel.findByIdAndUpdate(
      userId,
      {avatar: avatarUrl},
      {new: true}
    )
  }
}
