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
    const { paymentId } = body;

    if (!paymentId) {
      return res.status(400).json({ error: "Missing paymentId" });
    }

    const apiKey = process.env.PI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "Missing PI_API_KEY in Vercel environment variables" });
    }

    const piRes = await fetch(
      `https://api.minepi.com/v2/payments/${encodeURIComponent(paymentId)}/approve`,
      {
        method: "POST",
        headers: {
          Authorization: `Key ${apiKey}`,
          "Content-Type": "application/json"
        }
      }
    );

    const data = await piRes.json().catch(() => ({}));
    if (!piRes.ok) {
      return res.status(piRes.status).json({
        error: data.error || "Pi approve failed",
        details: data
      });
    }

    return res.status(200).json({ approved: true, payment: data });
  } catch (err) {
    return res.status(500).json({
      error: "Approve error",
      message: err?.message || "Unknown error"
    });
  }
}