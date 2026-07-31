import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const dateFormatter = new Intl.DateTimeFormat("it-IT", {
  weekday: "long",
  day: "2-digit",
  month: "long",
});
const timeFormatter = new Intl.DateTimeFormat("it-IT", {
  hour: "2-digit",
  minute: "2-digit",
});
const priceFormatter = new Intl.NumberFormat("it-IT", {
  style: "currency",
  currency: "EUR",
});

export async function sendBookingConfirmationEmail(params: {
  to: string;
  customerName: string;
  businessName: string;
  serviceName: string;
  startsAt: Date;
  priceCents: number;
}) {
  // Email sending is optional: without a RESEND_API_KEY the booking still
  // succeeds, it just won't trigger a confirmation email.
  if (!resend) return;

  const dateLabel = dateFormatter.format(params.startsAt);
  const timeLabel = timeFormatter.format(params.startsAt);
  const priceLabel = priceFormatter.format(params.priceCents / 100);

  try {
    await resend.emails.send({
      from: "Bookly <onboarding@resend.dev>",
      to: params.to,
      subject: `Prenotazione confermata — ${params.businessName}`,
      html: `
        <div style="font-family: -apple-system, Segoe UI, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; color: #18181b;">
          <p style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: #6366f1; font-weight: 600; margin: 0 0 8px;">Prenotazione confermata</p>
          <h1 style="font-size: 20px; margin: 0 0 20px;">${params.businessName}</h1>
          <p style="margin: 0 0 4px; color: #52525b;">Ciao ${params.customerName},</p>
          <p style="margin: 0 0 20px; color: #52525b;">la tua prenotazione è confermata. Ecco il riepilogo:</p>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
            <tr>
              <td style="padding: 8px 0; color: #71717a; font-size: 14px;">Servizio</td>
              <td style="padding: 8px 0; text-align: right; font-weight: 600;">${params.serviceName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #71717a; font-size: 14px; border-top: 1px solid #e4e4e7;">Data</td>
              <td style="padding: 8px 0; text-align: right; font-weight: 600; border-top: 1px solid #e4e4e7; text-transform: capitalize;">${dateLabel}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #71717a; font-size: 14px; border-top: 1px solid #e4e4e7;">Orario</td>
              <td style="padding: 8px 0; text-align: right; font-weight: 600; border-top: 1px solid #e4e4e7;">${timeLabel}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #71717a; font-size: 14px; border-top: 1px solid #e4e4e7;">Prezzo</td>
              <td style="padding: 8px 0; text-align: right; font-weight: 600; border-top: 1px solid #e4e4e7;">${priceLabel}</td>
            </tr>
          </table>
          <p style="margin: 0; color: #a1a1aa; font-size: 12px;">Se devi annullare, contatta direttamente l'attività.</p>
        </div>
      `,
    });
  } catch (err) {
    console.error("Failed to send booking confirmation email", err);
  }
}
