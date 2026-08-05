import * as Joi from 'joi';

export const createPostSchema = Joi.object({
  title: Joi.string().min(3).max(150).required(),
  content: Joi.string().min(1).required(),
  group: Joi.string().allow(null, ''),
});

export const updatePostSchema = Joi.object({
  title: Joi.string().min(3).max(150),
  content: Joi.string().min(1),
});
