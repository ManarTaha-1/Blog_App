import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type GroupDocument = Group & Document;

@Schema({ timestamps: true })
export class Group {
  _id: Types.ObjectId;

  @Prop({ required: true, trim: true })
  name: string;

  @Prop({ type: [Types.ObjectId], ref: 'User', default: [] })
  admins: Types.ObjectId[];

  @Prop({ type: [Types.ObjectId], ref: 'User', default: [] })
  members: Types.ObjectId[];

  @Prop({
    type: {
      canPost: { type: Boolean, default: true },
      canInvite: { type: Boolean, default: false },
    },
    default: {},
  })
  permissions: { canPost: boolean; canInvite: boolean };
}

export const GroupSchema = SchemaFactory.createForClass(Group);
