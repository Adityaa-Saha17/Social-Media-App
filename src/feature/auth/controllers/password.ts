import HTTP_STATUS from 'http-status-codes';
import { Request, Response } from 'express';
import { config } from '@root/config';
import { authService } from '@services/db/auth.service';
import { BadRequestError } from '@globals/helpers/error-handler';
import { IAuthDocument } from '@auth/interfaces/auth.interface';
import { joiValidator } from '@globals/decorators/joi-validation.decorator';
import { emailSchema, passwordSchema } from '@auth/schemes/password';
import crypto from 'crypto';
import { forgotPasswordTemplate } from '@services/emails/forget-password/forget-password-template';
import { emailQueue } from '@services/queues/email.queue';
import { IResetPasswordParams } from '@user/interfaces/user.interface';
import moment from 'moment';
import publicIP from 'ip';
import { resetPasswordTemplate } from '@services/emails/reset-password/reset-password-template';

export class Password{
  @joiValidator(emailSchema)
  public async create(req: Request, res: Response): Promise<void> {
    const {email} = req.body;
    const existingUser: IAuthDocument = await authService.getAuthUserByEmail(email);
    if(!existingUser){
      throw new BadRequestError('Invalid Credentials!');
    }

    const randomBytes: Buffer = await Promise.resolve(crypto.randomBytes(20));
    const randomCharacters: string = randomBytes.toString('hex');
    await authService.updatePasswordToken(existingUser._id, randomCharacters, Date.now() + 60 * 60 * 1000);

    const resetLink = `${config.CLIENT_URL}/reset-password?token=${randomCharacters}`;
    const template: string = forgotPasswordTemplate.passwordResetTemplate(existingUser.username!, resetLink);
    emailQueue.addEmailJob('forgetPasswordEmail', {template, receiverEmail: email, subject: 'Reset your password!'} );
    res.status(HTTP_STATUS.OK).json({ message: 'Password reset email sent.' });
  }

  @joiValidator(passwordSchema)
  public async update(req: Request, res: Response): Promise<void> {
    const {password, confirmPassword} = req.body;
    const {token} = req.params;
    if( password !== confirmPassword) {
      throw new BadRequestError('Passwords do not match!');
    }
    const existingUser: IAuthDocument = await authService.getAuthUserByPasswordToken(token);
    if(!existingUser){
      throw new BadRequestError('Reset Token has expired!');
    }

    existingUser.password = password;
    existingUser.passwordResetExpires = undefined;
    existingUser.passwordResetToken = undefined;
    await existingUser.save();

    const templateParam: IResetPasswordParams = {
      username: existingUser.username!,
      email: existingUser.email!,
      ipaddress: publicIP.address(),
      date: moment().format('DD/MM/YYYY HH:mm')
    };
    const template: string = resetPasswordTemplate.passwordResetConfirmationTemplate(templateParam);
    emailQueue.addEmailJob('forgetPasswordEmail', {template, receiverEmail: existingUser!.email, subject: 'Password reset confirmation'} );
    res.status(HTTP_STATUS.OK).json({ message: 'Password successfully updated.' });
  }
}
