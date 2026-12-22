/**
 * Email templates for Innovators Foundry.
 *
 * Pure string builders (no imports) so that both the app server and the
 * Supabase edge function can render the same email.
 */

const BRAND = {
  name: "Innovators Foundry",
  navy: "#0A1728",
  navySoft: "#122236",
  orange: "#FE890D",
  paper: "#F2EFE8",
  muted: "#B7BEC7",
  border: "#2C3B4E",
  site: "https://innovator-foundry.lovable.app",
};

/** Body copy uses Manrope. */
const BODY_FONT = "'Manrope',Arial,Helvetica,sans-serif";
/** Headings and display text use Urbanist. */
const HEAD_FONT = "'Urbanist',Arial,Helvetica,sans-serif";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layout(options: {
  preview: string;
  heading: string;
  body: string;
  footerNote?: string;
}): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="dark light" />
    <title>${escapeHtml(options.heading)}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Urbanist:wght@600;700;800&display=swap"
      rel="stylesheet"
    />
    <style>
      @media (max-width: 620px) {
        .if-shell { width: 100% !important; }
        .if-pad { padding-left: 22px !important; padding-right: 22px !important; }
        .if-otp { font-size: 34px !important; letter-spacing: 10px !important; }
        .if-title { font-size: 28px !important; line-height: 1.2 !important; }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background:${BRAND.navy};font-family:${BODY_FONT};">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(options.preview)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${BRAND.navy};padding:32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" class="if-shell" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;border:1px solid ${BRAND.border};border-radius:24px;overflow:hidden;background:${BRAND.navySoft};">
            <tr>
              <td class="if-pad" style="padding:30px 40px 26px;border-bottom:1px solid ${BRAND.border};">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td style="font-family:${HEAD_FONT};font-size:17px;font-weight:800;letter-spacing:0.14em;text-transform:uppercase;color:${BRAND.paper};">
                      Innovators&nbsp;Foundry
                    </td>
                    <td align="right" style="font-family:${BODY_FONT};font-size:11px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:${BRAND.orange};">
                      2026 Cohort
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td class="if-pad" style="padding:40px 40px 8px;font-family:${BODY_FONT};">
                <p style="margin:0 0 14px;font-size:11px;font-weight:800;letter-spacing:0.2em;text-transform:uppercase;color:${BRAND.orange};">
                  The Innovators Growth Partner
                </p>
                <h1 class="if-title" style="margin:0 0 18px;font-family:${HEAD_FONT};font-size:34px;line-height:1.15;font-weight:800;letter-spacing:-0.02em;color:${BRAND.paper};">
                  ${options.heading}
                </h1>
                ${options.body}
              </td>
            </tr>
            <tr>
              <td class="if-pad" style="padding:28px 40px 34px;font-family:${BODY_FONT};">
                <div style="height:1px;background:${BRAND.border};margin-bottom:22px;"></div>
                <p style="margin:0;font-size:12px;line-height:20px;color:${BRAND.muted};">
                  ${
                    options.footerNote ??
                    "You received this email because someone registered with this address on Innovators Foundry."
                  }
                </p>
                <p style="margin:14px 0 0;font-size:12px;line-height:20px;color:${BRAND.muted};">
                  <span style="color:${BRAND.paper};font-weight:700;">Innovators Foundry</span><br />
                  Lagos · Abuja · Online<br />
                  <a href="${BRAND.site}" style="color:${BRAND.orange};text-decoration:none;">${BRAND.site.replace(
                    "https://",
                    "",
                  )}</a>
                </p>
                <p style="margin:18px 0 0;font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:#6F7C8C;">
                  © 2026 Innovators Foundry
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export function renderOtpEmail(options: {
  firstName: string;
  code: string;
  expiresInMinutes: number;
}): { subject: string; html: string; text: string } {
  const firstName = escapeHtml(options.firstName || "Innovator");
  const subject = `Your Innovators Foundry verification code: ${options.code}`;

  const body = `
    <p style="margin:0 0 24px;font-size:16px;line-height:26px;color:${BRAND.muted};">
      Hi ${firstName}, welcome to the Foundry. Use the code below to confirm your email address and activate your account.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;border:1px solid ${BRAND.border};border-radius:18px;background:${BRAND.navy};">
      <tr>
        <td align="center" style="padding:30px 20px 26px;">
          <p style="margin:0 0 14px;font-size:11px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:${BRAND.muted};font-family:${BODY_FONT};">
            Your verification code
          </p>
          <p class="if-otp" style="margin:0;font-family:${HEAD_FONT};font-size:44px;line-height:1;font-weight:800;letter-spacing:14px;color:${BRAND.orange};">
            ${escapeHtml(options.code)}
          </p>
          <p style="margin:18px 0 0;font-size:12px;line-height:20px;color:${BRAND.muted};font-family:${BODY_FONT};">
            This code expires in ${options.expiresInMinutes} minutes.
          </p>
        </td>
      </tr>
    </table>
    <p style="margin:0 0 16px;font-family:${HEAD_FONT};font-size:15px;line-height:24px;color:${BRAND.paper};font-weight:700;">
      Next step
    </p>
    <p style="margin:0 0 24px;font-size:14px;line-height:24px;color:${BRAND.muted};">
      Go back to the confirmation screen and enter the six-digit code. After that, you can complete your registration and payment.
    </p>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px;">
      <tr>
        <td style="border-radius:10px;background:${BRAND.orange};">
          <a href="${BRAND.site}/verify-email" style="display:inline-block;padding:15px 26px;font-family:${HEAD_FONT};font-size:14px;font-weight:800;color:${BRAND.navy};text-decoration:none;">
            Confirm my email
          </a>
        </td>
      </tr>
    </table>
    <p style="margin:0;font-size:13px;line-height:22px;color:${BRAND.muted};">
      If you did not create this account, ignore this email. No account is active until a code is used.
    </p>`;

  return {
    subject,
    html: layout({
      preview: `Your Innovators Foundry code is ${options.code}. It expires in ${options.expiresInMinutes} minutes.`,
      heading: "Confirm your email address",
      body,
    }),
    text: `Hi ${options.firstName || "Innovator"},

Welcome to Innovators Foundry.

Your email verification code is ${options.code}.
This code expires in ${options.expiresInMinutes} minutes.

Enter it on ${BRAND.site}/verify-email to activate your account.

If you did not create this account, ignore this email.`,
  };
}

export function renderProfileSubmittedEmail(options: {
  firstName: string;
  lastName: string;
  email: string;
  amountFormatted: string;
  paymentUrl: string;
}): { subject: string; html: string; text: string } {
  const firstName = escapeHtml(options.firstName);
  const subject = "Your Innovators Foundry profile is submitted — payment pending";

  const rows: Array<[string, string]> = [
    ["Innovator", `${escapeHtml(options.firstName)} ${escapeHtml(options.lastName)}`],
    ["Email", escapeHtml(options.email)],
    ["Profile status", "Submitted"],
    ["Payment status", "Awaiting payment"],
    ["Registration fee", escapeHtml(options.amountFormatted)],
  ];

  const body = `
    <p style="margin:0 0 24px;font-size:16px;line-height:26px;color:${BRAND.muted};">
      Well done, ${firstName}. Your profile has been submitted successfully. One last step remains: confirm your place in the cohort by completing your registration payment.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 26px;border:1px solid ${BRAND.border};border-radius:16px;background:${BRAND.navy};">
      ${rows
        .map(
          ([label, value], index) => `<tr>
        <td style="padding:${index === 0 ? "20px" : "12px"} 20px ${
          index === rows.length - 1 ? "20px" : "12px"
        };border-bottom:${index === rows.length - 1 ? "0" : `1px solid ${BRAND.border}`};font-family:${BODY_FONT};font-size:13px;color:${BRAND.muted};">${label}</td>
        <td align="right" style="padding:${index === 0 ? "20px" : "12px"} 20px ${
          index === rows.length - 1 ? "20px" : "12px"
        };border-bottom:${index === rows.length - 1 ? "0" : `1px solid ${BRAND.border}`};font-family:${BODY_FONT};font-size:13px;font-weight:700;color:${
          label === "Payment status" ? BRAND.orange : BRAND.paper
        };">${value}</td>
      </tr>`,
        )
        .join("")}
    </table>
    <p style="margin:0 0 26px;font-size:14px;line-height:24px;color:${BRAND.muted};">
      Your dashboard opens as soon as payment is confirmed. Payment is handled securely by Paystack.
    </p>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 26px;">
      <tr>
        <td style="border-radius:10px;background:${BRAND.orange};">
          <a href="${options.paymentUrl}" style="display:inline-block;padding:15px 26px;font-family:${HEAD_FONT};font-size:14px;font-weight:800;color:${BRAND.navy};text-decoration:none;">
            Complete payment
          </a>
        </td>
      </tr>
    </table>
    <p style="margin:0;font-size:13px;line-height:22px;color:${BRAND.muted};">
      Keep this email. If you already paid, sign in again to see your dashboard.
    </p>`;

  return {
    subject,
    html: layout({
      preview: "Your profile is submitted. Complete payment to confirm your place.",
      heading: "Profile submitted. Payment pending.",
      body,
      footerNote: "You received this email because you submitted an Innovators Foundry registration.",
    }),
    text: `Well done, ${options.firstName}.

Your Innovators Foundry profile has been submitted.

Email: ${options.email}
Profile status: Submitted
Payment status: Awaiting payment
Registration fee: ${options.amountFormatted}

Complete payment: ${options.paymentUrl}

Your dashboard opens as soon as payment is confirmed.`,
  };
}

export function renderMentorWelcomeEmail(options: {
  fullName: string;
  email: string;
  temporaryPassword: string;
  loginUrl: string;
}): { subject: string; html: string; text: string } {
  const rawFirstName = options.fullName.trim().split(/\s+/)[0] || "Mentor";
  const firstName = escapeHtml(rawFirstName);
  const subject = "Welcome to the Innovators Foundry Guild of Mentors";
  const body = `
    <p style="margin:0 0 22px;font-size:16px;line-height:26px;color:${BRAND.muted};">
      Hi ${firstName}, thank you for applying to become a mentor with <b style="color:${BRAND.paper}">Innovators Foundry</b>. We have received your registration and created your Guild of Mentors account.
    </p>
    <div style="padding:22px;border:1px solid ${BRAND.orange};border-radius:14px;background:${BRAND.navy};">
      <p style="margin:0 0 16px;color:${BRAND.orange};font-size:12px;font-weight:800;letter-spacing:.16em;">A PERSONAL MESSAGE OF INVITATION</p>
      <p style="color:${BRAND.paper};font-size:15px;line-height:25px;">Right now, the next big African innovation sits in the mind of a teenager or young adult who simply hasn't met the right person to help bring it to life.</p>
      <p style="color:${BRAND.muted};font-size:14px;line-height:24px;">Every year, brilliant young Africans leave school with certificates, nurture ambitious ideas and dream of making a difference, yet many never get the mentorship, industry exposure or practical guidance needed to translate their potential into real-world impact. This is one of the gaps we are determined to close at <b style="color:${BRAND.paper}">Innovators Foundry</b>.</p>
      <p style="color:${BRAND.muted};font-size:14px;line-height:24px;"><b style="color:${BRAND.paper}">Beebahtics</b> is building an incubation programme for young, ambitious and aspiring innovators and entrepreneurs that equips them with the knowledge, skills, mindset and experience to become highly sought-after individuals.</p>
      <p style="color:${BRAND.muted};font-size:14px;line-height:24px;">But we know that building the innovators and entrepreneurs of the future takes more than a curriculum; it also takes access to people who have built, failed, learned, led and achieved. That is why we are inviting exceptional professionals, founders and industry leaders like you to join our <b style="color:${BRAND.paper}">Guild of Mentors</b>. Through your experience, insights and guidance, you can help young innovators sharpen their ideas, navigate challenges, build meaningful solutions and discover what is possible.</p>
      <p style="color:${BRAND.paper};font-size:15px;font-weight:700;line-height:25px;">We would be delighted to have you lend your expertise to this mission. Would you be open to joining our Guild of Mentors and helping shape the next generation of African innovators?</p>
      <p style="margin:0;color:${BRAND.muted};font-size:13px;">Suggested reply: <b>Yes, I'm in.</b> &nbsp; <b>No, I doubt it.</b> &nbsp; <b>I'll consider this later.</b></p>
    </div>
    <h2 style="margin:28px 0 10px;color:${BRAND.paper};font-family:${HEAD_FONT};font-size:21px;">Your account access details</h2>
    <p style="color:${BRAND.muted};font-size:14px;line-height:24px;">Your mentor account has been created successfully. To get started, use the temporary login credentials below to access your Guild of Mentors dashboard.</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${BRAND.border};border-radius:12px;background:${BRAND.navy};color:${BRAND.paper};"><tr><td style="padding:14px;color:${BRAND.muted}">Email address</td><td style="padding:14px;text-align:right">${escapeHtml(options.email)}</td></tr><tr><td style="padding:14px;border-top:1px solid ${BRAND.border};color:${BRAND.muted}">Temporary password</td><td style="padding:14px;border-top:1px solid ${BRAND.border};text-align:right;font-weight:700">${escapeHtml(options.temporaryPassword)}</td></tr></table>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0"><tr><td style="border-radius:10px;background:${BRAND.orange}"><a href="${escapeHtml(options.loginUrl)}" style="display:inline-block;padding:15px 24px;font-family:${HEAD_FONT};color:${BRAND.navy};font-weight:800;text-decoration:none">Access Your Mentor Account</a></td></tr></table>
    <p style="color:${BRAND.muted};font-size:13px;line-height:22px;">Click the button above or visit the mentor login page. Enter the email address and temporary password provided in this email. You will be asked to create a new password before accessing your dashboard.</p>
    <p style="color:${BRAND.orange};font-size:13px;line-height:22px;"><b>Security:</b> This temporary password expires in 24 hours and can only be used for your first sign-in. Do not share it with anyone.</p>`;
  return {
    subject,
    html: layout({
      preview: "Thank you for applying to become a mentor. Your invitation and access details are inside.",
      heading: "Welcome to the Guild of Mentors",
      body,
      footerNote:
        "You received this email because someone registered as a mentor with this address on Innovators Foundry.",
    }),
    text: `Hi ${rawFirstName},\n\nThank you for applying to become a mentor with Innovators Foundry. We have received your registration and created your Guild of Mentors account.\n\nA PERSONAL MESSAGE OF INVITATION\n\nRight now, the next big African innovation sits in the mind of a teenager or young adult who simply hasn't met the right person to help bring it to life.\n\nEvery year, brilliant young Africans leave school with certificates, nurture ambitious ideas and dream of making a difference, yet many never get the mentorship, industry exposure or practical guidance needed to translate their potential into real-world impact. This is one of the gaps we are determined to close at Innovators Foundry.\n\nBeebahtics is building an incubation programme for young, ambitious and aspiring innovators and entrepreneurs that equips them with the knowledge, skills, mindset and experience to become highly sought-after individuals.\n\nBuilding the innovators and entrepreneurs of the future takes access to people who have built, failed, learned, led and achieved. Join our Guild of Mentors to help young innovators sharpen ideas, navigate challenges and discover what is possible.\n\nWe would be delighted to have you lend your expertise to this mission. Would you be open to joining our Guild of Mentors and helping shape the next generation of African innovators?\n\nSuggested replies: Yes, I'm in. / No, I doubt it. / I'll consider this later.\n\nACCOUNT ACCESS\nYour mentor account has been created successfully. Use these credentials to access your dashboard.\nEmail: ${options.email}\nTemporary password: ${options.temporaryPassword}\n\nAccess Your Mentor Account: ${options.loginUrl}\nEnter these credentials at the mentor login page. You will be asked to create a new password before accessing your dashboard. The temporary password expires in 24 hours and can only be used for your first sign-in. Do not share it.`,
  };
}
