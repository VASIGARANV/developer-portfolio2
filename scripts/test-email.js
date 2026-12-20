const nodemailer = require('nodemailer');
const path = require('path');
require('@next/env').loadEnvConfig(path.resolve(__dirname, '..'));
const { personalData } = require(path.join(__dirname, '..', 'utils', 'data', 'personal-data'));

const user = process.env.EMAIL_ADDRESS?.trim();
const pass = process.env.GMAIL_PASSKEY?.replace(/\s/g, '');
const recipient =
  process.env.CONTACT_RECEIVER_EMAIL?.trim() || personalData.email || user;

if (!user || !pass) {
  console.error('\nMissing environment variables. Set EMAIL_ADDRESS and GMAIL_PASSKEY and re-run.');
  console.error('Add EMAIL_ADDRESS and GMAIL_PASSKEY to .env.local in the project root, then re-run this script.\n');
  process.exit(1);
}

const transporter = nodemailer.createTransport({
  service: 'gmail',
  host: 'smtp.gmail.com',
  port: 465,
  secure: true, // use SSL
  auth: { user, pass },
});

(async () => {
  try {
    console.log('Verifying SMTP transporter...');
    await transporter.verify();
    console.log('SMTP verified — ready to send.');

    console.log(`Sending test email to ${recipient}...`);

    const info = await transporter.sendMail({
      from: `Portfolio Test <${user}>`,
      to: recipient,
      subject: 'Portfolio SMTP Test',
      text: 'This is a test email sent from the portfolio test script. If you receive this, SMTP is working.',
    });

    console.log('Test email sent. Response:', info.response || info.messageId);
    process.exit(0);
  } catch (err) {
    console.error('\nSMTP test failed:');
    console.error(err);
    process.exit(1);
  }
})();
