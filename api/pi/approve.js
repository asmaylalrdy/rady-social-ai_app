export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { paymentId } = req.body || {};
  const PI_API_KEY = process.env.PI_API_KEY;
  const EXPECTED_AMOUNT = 0.01;

  if (!paymentId) {
    return res.status(400).json({ error: 'paymentId is required' });
  }

  try {
    // التحقق من تفاصيل الدفعة قبل الموافقة عليها
    const infoResponse = await fetch(`https://api.minepi.com/v2/payments/${paymentId}`, {
      headers: { 'Authorization': `Key ${PI_API_KEY}` }
    });
    const info = await infoResponse.json();

    if (!infoResponse.ok) {
      return res.status(400).json({ error: info });
    }

    if (Math.abs(Number(info.amount) - EXPECTED_AMOUNT) > 0.0000001) {
      return res.status(400).json({ error: 'Unexpected payment amount' });
    }

    const response = await fetch(`https://api.minepi.com/v2/payments/${paymentId}/approve`, {
      method: 'POST',
      headers: {
        'Authorization': `Key ${PI_API_KEY}`,
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();
    if (response.ok) {
      return res.status(200).json({ success: true, data });
    } else {
      return res.status(400).json({ error: data });
    }
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
