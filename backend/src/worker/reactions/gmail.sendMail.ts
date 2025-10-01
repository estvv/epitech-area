import nodemailer from 'nodemailer';

export async function GmailSendMail(payload: any) {
    console.log(`Reaction: sending mail to ${payload.to}`);

    const { to } = payload;
    const subject = payload.subject ?? '(no subject)';
    const body = payload.body ?? '';

    console.log(`[reaction] gmail.sendMail → to=${to}, subject=${subject}`);

    const testAccount = await nodemailer.createTestAccount();
    const transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        auth: { user: testAccount.user, pass: testAccount.pass }
    });

    const info = await transporter.sendMail({
        from: '"Area Worker" <test@example.com>',
        to,
        subject,
        text: `${body}`
    });

    console.log('Mail is sent: ', nodemailer.getTestMessageUrl(info));
}

export default GmailSendMail;
