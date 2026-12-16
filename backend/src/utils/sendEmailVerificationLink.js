
const sendBrevoEmail = async ({ email, subject, text, html }) => {
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      accept: "application/json",
      "api-key": process.env.BREVO_API_KEY,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      sender: {
        name: "SnipeShorty",
        email: process.env.BREVO_SENDER_EMAIL,
      },
      to: [{ email }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Brevo email failed");
  }

  console.log("MAIL SENT:", data.messageId);
  return data;
};

export const sendVerificationEmail = async (
  email,
  username,
  otp,
  verificationLink
) => {
  return await sendBrevoEmail({
    email,
    subject: "Verify your SnipeShorty account",

    text: `Hi ${username},

Thank you for signing up for SnipeShorty. Please verify your email address to activate your account.

Verify using this link: ${verificationLink}

Or use this OTP: ${otp}
The OTP is valid for 5 minutes. Please do not share it with anyone.

If you did not create this account, you can ignore this email.

Thanks,
SnipeShorty Team`,

    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #222;">
        <h2>Hi ${username},</h2>
        <p>Thank you for signing up for SnipeShorty. Please verify your email address to activate your account.</p>
        <p><b>Option 1:</b> Verify using the link below.</p>
        <p>
          <a href="${verificationLink}" style="background:#4f46e5;color:#fff;padding:10px 18px;text-decoration:none;border-radius:6px;display:inline-block;">Verify Email</a>
        </p>
        <p><b>Option 2:</b> Enter this OTP on the verification page.</p>
        <h2 style="letter-spacing:4px;">${otp}</h2>
        <p>The OTP is valid for <b>5 minutes</b>. Please do not share it with anyone.</p>
        <p>If you did not create this account, you can ignore this email.</p>
        <p>Thanks,<br><b>SnipeShorty Team</b></p>
      </div>
    `,
  });
};

export const sendEmailResetPasswordLink = async (
  email,
  username,
  resetLink
) => {
  return await sendBrevoEmail({
    email,
    subject: "Reset your SnipeShorty password",

    text: `Hi ${username},

We received a request to reset your SnipeShorty password.

Reset your password using this link: ${resetLink}

The link is valid for 15 minutes. If you did not request this, you can safely ignore this email.

Thanks,
SnipeShorty Team`,

    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; color: #222;">
        <h2>Hi ${username},</h2>
        <p>We received a request to reset your SnipeShorty password.</p>
        <p>
          <a href="${resetLink}" style="background:#4f46e5;color:#fff;padding:10px 18px;text-decoration:none;border-radius:6px;display:inline-block;">Reset Password</a>
        </p>
        <p>This link is valid for <b>15 minutes</b>.</p>
        <p>If you did not request a password reset, you can safely ignore this email.</p>
        <p>Thanks,<br><b>SnipeShorty Team</b></p>
      </div>
    `,
  });
};
