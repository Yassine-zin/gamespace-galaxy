export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { paymentId, subscriptionId, txid, userId } = req.body;
    const id = subscriptionId || paymentId;
    if (!id || !txid) return res.status(400).json({ error: 'ID and TXID required' });
    const API_KEY = process.env.PI_API_KEY;
    if (!API_KEY) return res.status(500).json({ error: 'Server configuration error' });
    const isSub = !!subscriptionId;
    const url = isSub
      ? `https://api.testnet.minepi.com/v2/subscriptions/${id}/complete`
      : `https://api.testnet.minepi.com/v2/payments/${id}/complete`;
    console.log('Completing', isSub ? 'subscription' : 'payment', id, 'TXID:', txid, 'User:', userId);
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Authorization': `Key ${API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ txid })
    });
    const data = await response.json();
    console.log('Completion response:', data);
    if (response.ok) return res.status(200).json({ success: true, data, message: 'Premium activated successfully' });
    return res.status(400).json({ error: 'Completion failed', details: data });
  } catch (error) {
    return res.status(500).json({ error: 'Internal server error', message: error.message });
  }
}
