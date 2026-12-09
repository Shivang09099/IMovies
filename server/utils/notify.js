// Notification service placeholder. In production, plug in an email/SMS provider
// (e.g. Nodemailer, SendGrid, Twilio). For the project it logs the message.
module.exports = function notify(user, subject, message) {
  console.log(`[notify] to=${user.email} | ${subject} | ${message}`);
};
