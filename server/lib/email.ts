import { loader } from "gruber";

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

export const useEmail = loader((): EmailService => {
  return new DebugEmailService();
});

export function sanitiseEmailAddress(input: string) {
  return input.trim().toLowerCase();
}
