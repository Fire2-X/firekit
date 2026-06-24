export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html?: string;
  text?: string;
  from?: string;
  replyTo?: string;
  attachments?: Array<{
    filename: string;
    content: string;
  }>;
}

export type SendEmailResult =
  | {
      success: true;
      data: unknown;
    }
  | {
      success: false;
      error: Error;
    };
