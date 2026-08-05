import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async findAll() {
    return this.userModel.find().select('-password');
  }

  async findOne(id: string) {
    const user = await this.userModel.findById(id).select('-password');
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async update(id: string, requester: { userId: string; role: string }, data: any) {
    if (requester.userId !== id && requester.role !== 'superadmin') {
      throw new ForbiddenException('You can only update your own profile');
    }
    const user = await this.userModel.findByIdAndUpdate(id, data, { new: true }).select('-password');
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async remove(id: string, requester: { userId: string; role: string }) {
    if (requester.userId !== id && requester.role !== 'superadmin') {
      throw new ForbiddenException('You can only delete your own profile');
    }
    const user = await this.userModel.findByIdAndDelete(id);
    if (!user) throw new NotFoundException('User not found');
    return { message: 'User deleted successfully' };
  }

  async updateProfileImage(id: string, imageUrl: string) {
    return this.userModel.findByIdAndUpdate(id, { profileImage: imageUrl }, { new: true }).select('-password');
  }
}
