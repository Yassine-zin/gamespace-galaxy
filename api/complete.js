export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { paymentId, txid } = req.body || {};
    if (!paymentId || !txid) {
      return res.status(400).json({ error: "Missing paymentId or txid" });
    }

    const apiKey = process.env.PI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "Missing PI_API_KEY in Vercel environment variables" });
    }

    const piRes = await fetch(`https://api.minepi.com/v2/payments/${encodeURIComponent(paymentId)}/complete`, {
      method: "POST",
      headers: {
        Authorization: `Key ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ txid })
    });

    const data = await piRes.json().catch(() => ({}));
    if (!piRes.ok) {
      return res.status(piRes.status).json({ error: data.error || "Pi complete failed", details: data });
    }

    return res.status(200).json({ completed: true, payment: data });
  } catch (err) {
    return res.status(500).json({ error: "Complete error", message: err?.message || "Unknown error" });
  }
}