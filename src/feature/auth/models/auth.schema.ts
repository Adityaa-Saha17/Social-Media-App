import { hash, compare } from 'bcryptjs';
import { IAuthDocument } from '@auth/interfaces/auth.interface';
import { model, Model, Schema } from 'mongoose';

const SALT_ROUND = 10;

const authSchema = new Schema<IAuthDocument>(
  {
    username: { type: String, required: true },
    uId: { type: String, required: true },
    email: { type: String, required: true },
    password: { type: String, required: true },
    avatarColor: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
    passwordResetToken: { type: String, default: '' },
    passwordResetExpires: { type: Number }
  },
  {
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        return ret;
      }
    }
  }
);

authSchema.pre<IAuthDocument>('save', async function () {
  if (!this.isModified('password')) return;

  this.password = await hash(this.password as string, SALT_ROUND);
});

authSchema.methods.comparePassword = async function (password: string): Promise<boolean> {
  return compare(password, this.password as string);
};

authSchema.methods.hashPassword = async function (password: string): Promise<string> {
  return hash(password, SALT_ROUND);
};

const AuthModel: Model<IAuthDocument> = model<IAuthDocument>('Auth', authSchema, 'Auth');

export { AuthModel };
