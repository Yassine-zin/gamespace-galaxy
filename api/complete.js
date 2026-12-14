export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { paymentId, txid, userId } = req.body;
    if (!paymentId || !txid) return res.status(400).json({ error: 'ID and TXID required' });
    const API_KEY = process.env.PI_API_KEY;
    if (!API_KEY) return res.status(500).json({ error: 'Server configuration error - PI_API_KEY missing' });
    const response = await fetch(`https://api.minepi.com/v2/payments/${paymentId}/complete`, {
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
