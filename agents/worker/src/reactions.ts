import nodemailer from "nodemailer";

export const reactions: { [key: string]: (payload: any) => Promise<void> } = {
  send_mail: async (payload: { from: string; subject: string; body: string }) => {
    console.log(`Reaction: sending mail to ${payload.from}`);

    const testAccount = await nodemailer.createTestAccount();
    const transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });

    const info = await transporter.sendMail({
      from: '"Area Worker" <test@example.com>',
      to: payload.from,
      subject: `Re: ${payload.subject}`,
      text: `MESSAGE:\n${payload.body}`,
    });

    console.log("Mail is sent: ", nodemailer.getTestMessageUrl(info));
  },
};
