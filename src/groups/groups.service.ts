import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Group, GroupDocument } from './schemas/group.schema';

@Injectable()
export class GroupsService {
  constructor(@InjectModel(Group.name) private groupModel: Model<GroupDocument>) {}

  async create(name: string, creatorId: string) {
    return this.groupModel.create({
      name,
      admins: [creatorId],
      members: [creatorId],
    });
  }

  async findAll() {
    return this.groupModel.find();
  }

  async findOne(id: string) {
    const group = await this.groupModel.findById(id);
    if (!group) throw new NotFoundException('Group not found');
    return group;
  }

  private isAdmin(group: GroupDocument, userId: string, role: string) {
    if (role === 'superadmin') return true;
    return group.admins.some((a) => a.toString() === userId);
  }

  async addMember(groupId: string, userId: string, requester: { userId: string; role: string }) {
    const group = await this.findOne(groupId);
    if (!this.isAdmin(group, requester.userId, requester.role)) {
      throw new ForbiddenException('Only admins manage group users');
    }
    if (!group.members.some((m) => m.toString() === userId)) {
      group.members.push(new Types.ObjectId(userId));
      await group.save();
    }
    return group;
  }

  async removeMember(groupId: string, userId: string, requester: { userId: string; role: string }) {
    const group = await this.findOne(groupId);
    if (!this.isAdmin(group, requester.userId, requester.role)) {
      throw new ForbiddenException('Only admins manage group users');
    }
    group.members = group.members.filter((m) => m.toString() !== userId) as any;
    group.admins = group.admins.filter((a) => a.toString() !== userId) as any;
    await group.save();
    return group;
  }

  async addAdmin(groupId: string, userId: string, requester: { userId: string; role: string }) {
    const group = await this.findOne(groupId);
    if (!this.isAdmin(group, requester.userId, requester.role)) {
      throw new ForbiddenException('Only admins manage group users');
    }
    if (!group.members.some((m) => m.toString() === userId)) {
      throw new BadRequestException('User must be a member before becoming an admin');
    }
    if (!group.admins.some((a) => a.toString() === userId)) {
      group.admins.push(new Types.ObjectId(userId));
      await group.save();
    }
    return group;
  }

  async updatePermissions(
    groupId: string,
    data: { canPost?: boolean; canInvite?: boolean },
    requester: { userId: string; role: string },
  ) {
    const group = await this.findOne(groupId);
    if (!this.isAdmin(group, requester.userId, requester.role)) {
      throw new ForbiddenException('Only admins manage group permissions');
    }
    group.permissions = { ...group.permissions, ...data };
    await group.save();
    return group;
  }

  async isMember(groupId: string, userId: string) {
    const group = await this.findOne(groupId);
    return group.members.some((m) => m.toString() === userId);
  }
}
