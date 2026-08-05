import * as Joi from 'joi';

export const createGroupSchema = Joi.object({
  name: Joi.string().min(3).max(50).required(),
});

export const manageMemberSchema = Joi.object({
  userId: Joi.string().required(),
});

export const updatePermissionsSchema = Joi.object({
  canPost: Joi.boolean(),
  canInvite: Joi.boolean(),
});
