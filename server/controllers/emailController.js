const resend = require('../tools/mailer');
const { contactEmailContent, welcomeAddedEmailContent } = require('../templates/emailTemplates');

const sendContactEmail = async (req, res) => {
    const { name, email, phone, message, lang, website } = req.body;

    // Honeypot check: real users never see or fill this field
    if (website) {
        console.warn('Honeypot triggered – bot submission blocked');
        return res.json({ success: true }); // fake success so the bot doesn't retry
    }

    const { subject, html } = (contactEmailContent[lang] || contactEmailContent.he)(name, email, phone, message);
    try {
        await resend.emails.send({
            from: 'NNC-Law <noreply@nnc-law.com>',
            to: 'nnc@nnc-law.com',
            subject,
            html,
            reply_to: email,
        });
        res.json({ success: true });
    } catch (err) {
        console.error('Email error:', err);
        res.status(500).json({ success: false });
    }
};

const sendWelcomeEmail = async (req, res) => {
    const { name, email, password, lang } = req.body;
    const { subject, html } = (welcomeAddedEmailContent[lang] || welcomeAddedEmailContent.he)(name, email, password);
    try {
        await resend.emails.send({
            from: 'NNC-Law <noreply@nnc-law.com>',
            to: email,
            subject,
            html,
        });
        res.json({ success: true });
    } catch (err) {
        console.error('Welcome email error:', err);
        res.status(500).json({ success: false });
    }
};

module.exports = { sendContactEmail, sendWelcomeEmail };
