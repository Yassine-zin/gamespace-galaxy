export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { paymentId } = req.body || {};
    if (!paymentId) {
      return res.status(400).json({ error: "Missing paymentId" });
    }

    const apiKey = process.env.PI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "Missing PI_API_KEY in Vercel environment variables" });
    }

    const piRes = await fetch(`https://api.minepi.com/v2/payments/${encodeURIComponent(paymentId)}/approve`, {
      method: "POST",
      headers: {
        Authorization: `Key ${apiKey}`,
        "Content-Type": "application/json"
      }
    });

    const data = await piRes.json().catch(() => ({}));
    if (!piRes.ok) {
      return res.status(piRes.status).json({ error: data.error || "Pi approve failed", details: data });
    }

    return res.status(200).json({ approved: true, payment: data });
  } catch (err) {
    return res.status(500).json({ error: "Approve error", message: err?.message || "Unknown error" });
  }
}