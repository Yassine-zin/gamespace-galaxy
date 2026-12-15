export default async function handler(req, res) {
  const origin = req.headers.origin;
  const allowedOrigins = [
    "https://gamespace-galaxy.vercel.app",
    "https://gamespacegalaxy5190.pinet.com",
    "https://darkzone.pi"
  ];

  if (allowedOrigins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  } else {
    res.setHeader("Access-Control-Allow-Origin", "*");
  }

  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const { paymentId, txid } = body;

    if (!paymentId) {
      return res.status(400).json({ error: "Missing paymentId" });
    }

    const apiKey = process.env.PI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "Missing PI_API_KEY in Vercel environment variables" });
    }

    const piRes = await fetch(
      `https://api.minepi.com/v2/payments/${encodeURIComponent(paymentId)}/complete`,
      {
        method: "POST",
        headers: {
          Authorization: `Key ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(txid ? { txid } : {})
      }
    );

    const data = await piRes.json().catch(() => ({}));
    if (!piRes.ok) {
      return res.status(piRes.status).json({
        error: data.error || "Pi complete failed",
        details: data
      });
    }

    return res.status(200).json({ completed: true, payment: data });
  } catch (err) {
    return res.status(500).json({
      error: "Complete error",
      message: err?.message || "Unknown error"
    });
  }
}