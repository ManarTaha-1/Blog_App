import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  UsePipes,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JoiValidationPipe } from '../common/pipes/joi-validation.pipe';
import { updateUserSchema } from './dto/user.validation';
import { ImagekitService } from '../common/services/imagekit.service';
import { multerOptions } from '../common/multer/multer.config';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(
    private usersService: UsersService,
    private imagekitService: ImagekitService,
  ) {}

  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @UsePipes(new JoiValidationPipe(updateUserSchema))
  update(@Param('id') id: string, @CurrentUser() user: any, @Body() body: any) {
    return this.usersService.update(id, user, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.usersService.remove(id, user);
  }

  @Post(':id/profile-image')
  @UseInterceptors(FileInterceptor('image', multerOptions))
  async uploadProfileImage(@Param('id') id: string, @UploadedFile() file: Express.Multer.File) {
    const url = await this.imagekitService.uploadFile(file, 'profile-images');
    return this.usersService.updateProfileImage(id, url);
  }
}
