import { Body, Controller, Get, Param, Patch, Post, UseGuards, UsePipes } from '@nestjs/common';
import { GroupsService } from './groups.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JoiValidationPipe } from '../common/pipes/joi-validation.pipe';
import { createGroupSchema, manageMemberSchema, updatePermissionsSchema } from './dto/group.validation';

@Controller('groups')
@UseGuards(JwtAuthGuard)
export class GroupsController {
  constructor(private groupsService: GroupsService) {}

  @Post()
  @UsePipes(new JoiValidationPipe(createGroupSchema))
  create(@Body() body: { name: string }, @CurrentUser() user: any) {
    return this.groupsService.create(body.name, user.userId);
  }

  @Get()
  findAll() {
    return this.groupsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.groupsService.findOne(id);
  }

  @Post(':id/members')
  @UsePipes(new JoiValidationPipe(manageMemberSchema))
  addMember(@Param('id') id: string, @Body() body: { userId: string }, @CurrentUser() user: any) {
    return this.groupsService.addMember(id, body.userId, user);
  }

  @Patch(':id/members/remove')
  @UsePipes(new JoiValidationPipe(manageMemberSchema))
  removeMember(@Param('id') id: string, @Body() body: { userId: string }, @CurrentUser() user: any) {
    return this.groupsService.removeMember(id, body.userId, user);
  }

  @Post(':id/admins')
  @UsePipes(new JoiValidationPipe(manageMemberSchema))
  addAdmin(@Param('id') id: string, @Body() body: { userId: string }, @CurrentUser() user: any) {
    return this.groupsService.addAdmin(id, body.userId, user);
  }

  @Patch(':id/permissions')
  @UsePipes(new JoiValidationPipe(updatePermissionsSchema))
  updatePermissions(
    @Param('id') id: string,
    @Body() body: { canPost?: boolean; canInvite?: boolean },
    @CurrentUser() user: any,
  ) {
    return this.groupsService.updatePermissions(id, body, user);
  }
}
