import { config } from "@root/config";
import Logger from "bunyan";
import nodemailer from 'nodemailer';
import Mail from 'nodemailer/lib/mailer';
import sendGridMail from '@sendgrid/mail';
import { BadRequestError } from "@globals/helpers/error-handler";

interface IMailOptions{
  from: string,
  to: string,
  subject: string,
  html: string
};

const log: Logger = config.createLogger('mailOptions');
sendGridMail.setApiKey(config.SENDGRID_API_KEY!);

class MailTransport{
  public async sendEmail(recieverEmail: string, subject: string, body: string): Promise<void>{
    if(config.NODE_ENV === 'development' || config.NODE_ENV === 'test'){
      this.developmentEmailSender(recieverEmail, subject, body);
    } else{
      this.productionEmailSender(recieverEmail, subject, body);
    }
  }

  private async developmentEmailSender(recieverEmail: string, subject: string, body: string): Promise<void> {
    const transporter: Mail = nodemailer.createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: config.SENDER_EMAIL!,
        pass: config.SENDER_EMAIL_PASSWORD!,
      },
    });

    const mailOptions: IMailOptions = {
      from: `Chatty App ${config.SENDER_EMAIL}`,
      to: recieverEmail,
      subject,
      html: body
    };

    try {
      await transporter.sendMail(mailOptions);
      log.info('Development email send Successfully!');
    } catch (error) {
      log.error('Error Sending email', error);
      throw new BadRequestError('Error Sending Error');
    }
  }

  private async productionEmailSender(recieverEmail: string, subject: string, body: string): Promise<void> {
    const mailOptions: IMailOptions = {
      from: `Chatty App ${config.SENDER_EMAIL}`,
      to: recieverEmail,
      subject,
      html: body
    };

    try {
      await sendGridMail.send(mailOptions);
      log.info('Production email send Successfully!');
    } catch (error) {
      log.error('Error Sending email', error);
      throw new BadRequestError('Error Sending Error');
    }
  }
}

export const mailTransport: MailTransport = new MailTransport();
