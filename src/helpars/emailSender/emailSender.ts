import nodemailer from "nodemailer";
import config from "../../config";
import ApiError from "../../errors/ApiErrors";

const emailSender = async (subject: string, email: string, html: string) => {
  // Development Mode: If email is not configured, print to console instead
  if (!config.emailSender.email || !config.emailSender.app_pass) {
    console.log("\n" + "=".repeat(60));
    console.log("📧 EMAIL NOT CONFIGURED - DEVELOPMENT MODE");
    console.log("=".repeat(60));
    console.log(`To: ${email}`);
    console.log(`Subject: ${subject}`);
    console.log("-".repeat(60));
    
    // Extract OTP from HTML if present
    const otpMatch = html.match(/<h1[^>]*>(\d{6})<\/h1>/) || html.match(/(\d{6})/);
    if (otpMatch) {
      console.log(`\n🔑 YOUR OTP CODE: ${otpMatch[1]}`);
      console.log(`\n⏰ Valid for 5 minutes\n`);
    } else {
      console.log(html.replace(/<[^>]*>/g, '')); // Strip HTML tags
    }
    console.log("=".repeat(60) + "\n");
    return; // Don't throw error in development
  }

  // Production Mode: Send actual email
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: config.emailSender.email,
      pass: config.emailSender.app_pass,
    },
  });

  const emailTransport = transporter;

  const mailOptions = {
    from: `"StorySocket" <${config.emailSender.email}>`,
    to: email,
    subject,
    html,
  };

  // Send the email
  try {
    const info = await emailTransport.sendMail(mailOptions);
    console.log("✅ Email sent: " + info.response);
  } catch (error) {
    console.error("❌ Error sending email:", error);
    throw new ApiError(500, "Error sending email");
  }
};

export default emailSender;
