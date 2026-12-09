import nodemailer from 'nodemailer';

interface MailOptions {
  to: string;
  subject: string;
  text: string;
}

export async function sendMail({ to, subject, text }: MailOptions) {
  const { SMTP_EMAIL, SMTP_PASSWORD } = process.env;

  const transport = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: SMTP_EMAIL,
      pass: SMTP_PASSWORD,
    },
  });

  try {
    await transport.verify();
  } catch (error) {
    console.error("Failed to verify transport:", errorClass(error));
    throw new Error("Failed to verify transport");
  }

  try {
    await transport.sendMail({
      from: SMTP_EMAIL,
      to,
      subject,
      text,
    });
  } catch (error) {
    console.error("Failed to send mail:", errorClass(error));
    throw new Error("Failed to send mail");
  }
}

/**
 * What may reach the log: the error's class and nodemailer's code (EAUTH, ECONNECTION...).
 * The full error object can carry the SMTP server's reply, addresses or the message itself.
 */
function errorClass(error: unknown): string {
  if (!(error instanceof Error)) return typeof error;
  const code = (error as { code?: unknown }).code;
  return typeof code === 'string' ? `${error.name} ${code}` : error.name;
}
