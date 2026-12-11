export interface WhatsAppNotifyInput {
  phone?: string;
  name?: string;
}

function normalizeIndianPhone(raw?: string): string | null {
  if (!raw) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  if (digits.length >= 10 && digits.length <= 15) return digits;
  return null;
}

/**
 * Sends a WhatsApp Cloud API template message when WHATSAPP_ACCESS_TOKEN and
 * WHATSAPP_PHONE_NUMBER_ID are configured. Non-blocking: never fails the form submission.
 */
export async function sendWhatsAppTemplate({ phone }: WhatsAppNotifyInput): Promise<void> {
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const templateName = process.env.WHATSAPP_TEMPLATE_NAME || "hello_world";
  const to = normalizeIndianPhone(phone);

  if (!token || !phoneNumberId || !to) return;

  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${phoneNumberId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        messaging_product: "whatsapp",
        to,
        type: "template",
        template: {
          name: templateName,
          language: { code: "en" },
        },
      }),
    });
    if (!res.ok) {
      console.error("WhatsApp template send failed:", res.status);
    }
  } catch (err) {
    console.error("WhatsApp template error:", err instanceof Error ? err.message : err);
  }
}
