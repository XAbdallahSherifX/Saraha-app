import nodemailer from "nodemailer";
import {
  APP_NAME,
  EMAIL_APP,
  EMAIL_APP_PASSWORD,
} from "../../../../config/config.service.js";
import { internalServerErrorException } from "../response/error.response.js";

export async function sendEmail({
  to = [],
  cc = [],
  bcc = [],
  subject,
  html,
  attachments = [],
}) {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: EMAIL_APP,
      pass: EMAIL_APP_PASSWORD,
    },
  });

  const mailOptions = {
    from: `"${APP_NAME}" <${EMAIL_APP}>`,
    to,
    cc,
    bcc,
    subject,
    html,
    attachments,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent successfully");
  } catch (error) {
    console.error("Error sending email: ", error);
    throw internalServerErrorException("Failed to dispatch email.");
  }
}
