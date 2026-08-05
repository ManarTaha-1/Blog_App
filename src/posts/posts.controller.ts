import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post as HttpPost,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
  UsePipes,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { PostsService } from './posts.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JoiValidationPipe } from '../common/pipes/joi-validation.pipe';
import { createPostSchema, updatePostSchema } from './dto/post.validation';
import { ImagekitService } from '../common/services/imagekit.service';
import { multerOptions } from '../common/multer/multer.config';
import { GroupsService } from '../groups/groups.service';

@Controller('posts')
@UseGuards(JwtAuthGuard)
export class PostsController {
  constructor(
    private postsService: PostsService,
    private imagekitService: ImagekitService,
    private groupsService: GroupsService,
  ) {}

  @HttpPost()
  @UsePipes(new JoiValidationPipe(createPostSchema))
  create(@Body() body: { title: string; content: string; group?: string }, @CurrentUser() user: any) {
    return this.postsService.create(body, user.userId);
  }

  @Get()
  async findAll(@CurrentUser() user: any) {
    const groups = await this.groupsService.findAll();
    const userGroupIds = groups
      .filter((g) => g.members.some((m) => m.toString() === user.userId))
      .map((g) => g._id.toString());
    return this.postsService.findAll(user.userId, userGroupIds);
  }

  @Get('me')
  findMyPosts(@CurrentUser() user: any) {
    return this.postsService.findUserPosts(user.userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.postsService.findOne(id);
  }

  @Patch(':id')
  @UsePipes(new JoiValidationPipe(updatePostSchema))
  update(@Param('id') id: string, @CurrentUser() user: any, @Body() body: any) {
    return this.postsService.update(id, user, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.postsService.remove(id, user);
  }

  @HttpPost(':id/images')
  @UseInterceptors(FilesInterceptor('images', 5, multerOptions))
  async uploadImages(
    @Param('id') id: string,
    @CurrentUser() user: any,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    const urls = await this.imagekitService.uploadFiles(files, 'post-images');
    return this.postsService.addImages(id, user, urls);
  }
}
