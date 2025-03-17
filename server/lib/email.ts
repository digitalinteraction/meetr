import { loader } from "gruber";
import { appConfig } from "../config.ts";

export interface SendEmailOptions {
  subject: string;
  emailAddress: string;
  html: string;
}

// TODO: gruber candidate
export interface EmailService {
  send(options: SendEmailOptions): Promise<boolean>;
}

export class DebugEmailService implements EmailService {
  async send(options: SendEmailOptions): Promise<boolean> {
    console.log(
      "EMAIL to=%s subject=%s",
      options.emailAddress,
      options.subject,
      options.html,
    );
    return true;
  }
}

const tracking_settings = {
  click_tracking: { enable: false },
  open_tracking: { enable: false },
  subscription_tracking: { enable: false },
  ganalytics: { enable: false },
};

export interface SendgridEmailOptions {
  apiKey: string;
  fromAddress: string;
}

export class SendgrindEmailService implements EmailService {
  options: SendgridEmailOptions;
  constructor(options: SendgridEmailOptions) {
    this.options = options;
  }

  async send({
    emailAddress,
    html,
    subject,
  }: SendEmailOptions): Promise<boolean> {
    const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
      method: "POST",
      headers: {
        authorization: `Bearer ${this.options.apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        tracking_settings,
        from: {
          name: "",
          email: this.options.fromAddress,
        },
        personalizations: [{ to: [{ name: "", email: emailAddress }] }],
        subject: subject,
        content: [{ type: "text/html", value: html }],
      }),
    });

    return res.ok;
  }
}

export const useEmail = loader((): EmailService => {
  return appConfig.email.apiKey
    ? new SendgrindEmailService(appConfig.email)
    : new DebugEmailService();
});

export function sanitiseEmailAddress(input: string) {
  return input.trim().toLowerCase();
}
