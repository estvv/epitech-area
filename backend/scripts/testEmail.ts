import nodemailer from 'nodemailer';
import * as dotenv from 'dotenv';

dotenv.config();

const testEmail = async () => {
    console.log('='.repeat(60));
    console.log('EMAIL CONFIGURATION TEST');
    console.log('='.repeat(60));

    console.log('\n1. Checking environment variables:');
    console.log('   AREA_EMAIL:', process.env.AREA_EMAIL ? '✓ Set' : '✗ NOT SET');
    console.log('   AREA_EMAIL_PASSWORD:', process.env.AREA_EMAIL_PASSWORD ? '✓ Set' : '✗ NOT SET');

    if (!process.env.AREA_EMAIL || !process.env.AREA_EMAIL_PASSWORD) {
        console.error('\n❌ Error: Email credentials are not set in environment variables!');
        process.exit(1);
    }

    console.log('   Email address:', process.env.AREA_EMAIL);
    console.log('   Password length:', process.env.AREA_EMAIL_PASSWORD.length, 'characters');

    console.log('\n2. Creating email transporter...');
    const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.AREA_EMAIL,
            pass: process.env.AREA_EMAIL_PASSWORD
        }
    });

    console.log('\n3. Verifying SMTP connection...');
    try {
        await transporter.verify();
        console.log('   ✓ SMTP connection verified successfully!');
    } catch (error) {
        console.error('   ✗ SMTP connection failed!');
        console.error('   Error:', error);
        process.exit(1);
    }

    console.log('\n4. Sending test email...');
    const testAddress = process.env.AREA_EMAIL;

    try {
        const info = await transporter.sendMail({
            from: process.env.AREA_EMAIL,
            to: testAddress,
            subject: 'AREA - Test Email',
            html: `
                <h2>Test Email from AREA Application</h2>
                <p>If you receive this email, your email configuration is working correctly!</p>
                <p><strong>Timestamp:</strong> ${new Date().toISOString()}</p>
                <hr>
                <p style="color: #666; font-size: 12px;">
                    This is an automated test email from your AREA application.
                </p>
            `
        });

        console.log('   ✓ Email sent successfully!');
        console.log('   Message ID:', info.messageId);
        console.log('   Response:', info.response);
        console.log('\n✅ All tests passed! Email configuration is working correctly.');
        console.log(`   Check your inbox at ${testAddress}`);
    } catch (error) {
        console.error('   ✗ Failed to send email!');
        console.error('   Error:', error);

        if (error instanceof Error) {
            console.error('\n📋 Error details:');
            console.error('   Message:', error.message);
            if ('code' in error) {
                console.error('   Code:', (error as any).code);
            }
            if ('command' in error) {
                console.error('   Command:', (error as any).command);
            }
        }

        console.log('\n💡 Common solutions:');
        console.log('   1. Verify you are using a Gmail App Password, not your regular password');
        console.log('   2. Ensure 2-factor authentication is enabled on your Gmail account');
        console.log('   3. Generate a new App Password at: https://myaccount.google.com/apppasswords');
        console.log('   4. Check that "Less secure app access" is NOT enabled (use App Passwords instead)');
        console.log('   5. Verify your network allows outbound SMTP connections (port 587/465)');

        process.exit(1);
    }

    console.log('='.repeat(60));
};

testEmail().catch((error) => {
    console.error('Unexpected error:', error);
    process.exit(1);
});

