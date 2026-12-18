import piBackend from "pi-backend";

const PiNetwork =
  piBackend.default?.PiNetwork ||
  piBackend.PiNetwork ||
  piBackend.default ||
  piBackend;

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const auth = req.headers.authorization || "";
    const accessToken = auth.replace("Bearer ", "").trim();
    if (!accessToken) {
      return res.status(401).json({ error: "Missing access token" });
    }

    const meRes = await fetch("https://api.minepi.com/v2/me", {
      headers: { Authorization: `Bearer ${accessToken}` }
    });
    const me = await meRes.json().catch(() => ({}));
    if (!meRes.ok || !me.uid) {
      return res.status(401).json({ error: "Invalid Pi user", details: me });
    }

    const apiKey = (process.env.PI_API_KEY || "").trim();
    const seed = (process.env.PI_WALLET_PRIVATE_SEED || "").trim();
    if (!apiKey || !seed) {
      return res.status(500).json({
        error: "Missing PI_API_KEY or PI_WALLET_PRIVATE_SEED"
      });
    }

    const createRes = await fetch("https://api.minepi.com/v2/payments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Key ${apiKey}`
      },
      body: JSON.stringify({
        payment: {
          amount: 0.01,
          memo: "GameSpace Galaxy test reward",
          metadata: { type: "test_reward" },
          uid: me.uid
        }
      })
    });
    const created = await createRes.json().catch(() => ({}));
    if (!createRes.ok || !created.identifier) {
      return res.status(createRes.status || 500).json({
        error: "Create payment failed",
        message: JSON.stringify(created)
      });
    }

    const pi = new PiNetwork(apiKey, seed);
    const txid = await pi.submitPayment(created.identifier);
    const payment = await pi.completePayment(created.identifier, txid);

    return res.status(200).json({
      success: true,
      paymentId: created.identifier,
      txid,
      payment
    });
  } catch (err) {
    return res.status(500).json({
      error: "Reward failed",
      message: err?.response?.data
        ? JSON.stringify(err.response.data)
        : err?.message || "Unknown error"
    });
  }
}