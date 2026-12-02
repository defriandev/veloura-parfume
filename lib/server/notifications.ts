export interface OrderNotificationPayload {
  orderNumber: string;
  email: string;
  phone: string;
  status: string;
  total: number;
}

/**
 * Mengirim notifikasi email/WhatsApp status pesanan jika kredensial dikonfigurasi,
 * atau mencatat log sandbox untuk pengujian lokal.
 */
export async function dispatchOrderNotification(
  payload: OrderNotificationPayload
): Promise<{ emailSent: boolean; whatsappSent: boolean }> {
  let emailSent = false;
  let whatsappSent = false;

  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || "VELOURA <no-reply@veloura.id>",
          to: [payload.email],
          subject: `Pembaruan Pesanan ${payload.orderNumber}: ${payload.status}`,
          text: `Terima kasih telah berbelanja di VELOURA. Status pesanan ${payload.orderNumber} saat ini: ${payload.status}. Total: Rp ${payload.total.toLocaleString("id-ID")}.`,
        }),
      });
      emailSent = res.ok;
    } catch {
      emailSent = false;
    }
  }

  const waWebhook = process.env.WHATSAPP_WEBHOOK_URL;
  if (waWebhook) {
    try {
      const res = await fetch(waWebhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: payload.phone,
          message: `[VELOURA] Pesanan ${payload.orderNumber} — Status: ${payload.status}. Total: Rp ${payload.total.toLocaleString("id-ID")}.`,
        }),
      });
      whatsappSent = res.ok;
    } catch {
      whatsappSent = false;
    }
  }

  return { emailSent, whatsappSent };
}
