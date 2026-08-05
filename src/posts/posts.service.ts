import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Post, PostDocument } from './schemas/post.schema';
import { GroupsService } from '../groups/groups.service';

@Injectable()
export class PostsService {
  constructor(
    @InjectModel(Post.name) private postModel: Model<PostDocument>,
    private groupsService: GroupsService,
  ) {}

  async create(data: { title: string; content: string; group?: string }, authorId: string) {
    if (data.group) {
      const group = await this.groupsService.findOne(data.group);
      const isMember = group.members.some((m) => m.toString() === authorId);
      if (!isMember) {
        throw new ForbiddenException('Only allowed users post in this group');
      }
      if (group.permissions?.canPost === false) {
        throw new ForbiddenException('Posting is disabled in this group');
      }
    }
    return this.postModel.create({ ...data, author: authorId });
  }

  async findAll(userId: string, userGroupIds: string[]) {
    return this.postModel
      .find({ $or: [{ group: null }, { group: { $in: userGroupIds } }] })
      .sort({ createdAt: -1 })
      .populate('author', 'username profileImage')
      .populate('group', 'name');
  }

  async findOne(id: string) {
    const post = await this.postModel
      .findById(id)
      .populate('author', 'username profileImage')
      .populate('group', 'name');
    if (!post) throw new NotFoundException('Post not found');
    return post;
  }

  async findUserPosts(userId: string) {
    return this.postModel.find({ author: userId }).sort({ createdAt: -1 });
  }

  private async checkOwnership(id: string, requester: { userId: string; role: string }) {
    const post = await this.postModel.findById(id);
    if (!post) throw new NotFoundException('Post not found');
    if (requester.role !== 'superadmin' && post.author.toString() !== requester.userId) {
      throw new ForbiddenException('Only the owner can edit or delete this post');
    }
    return post;
  }

  async update(id: string, requester: { userId: string; role: string }, data: any) {
    await this.checkOwnership(id, requester);
    return this.postModel.findByIdAndUpdate(id, data, { new: true });
  }

  async remove(id: string, requester: { userId: string; role: string }) {
    await this.checkOwnership(id, requester);
    await this.postModel.findByIdAndDelete(id);
    return { message: 'Post deleted successfully' };
  }

  async addImages(id: string, requester: { userId: string; role: string }, urls: string[]) {
    const post = await this.checkOwnership(id, requester);
    post.images.push(...urls);
    await post.save();
    return post;
  }
}
