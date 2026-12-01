// ═══════════════════════════════════════════════
// NOTIFY-LOGIN — Notificación de acceso a ETHAN
// Manda un email informativo a miguel@miralbellguerin.com
// cada vez que alguien inicia sesión en la plataforma.
// ═══════════════════════════════════════════════

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, timestamp } = req.body || {};

  if (!email) {
    return res.status(400).json({ error: 'Missing email' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error('[notify-login] RESEND_API_KEY not configured');
    return res.status(500).json({ error: 'Email service not configured' });
  }

  const fecha = new Date(timestamp || Date.now());
  const fechaStr = fecha.toLocaleString('es-ES', {
    timeZone: 'Europe/Madrid',
    dateStyle: 'full',
    timeStyle: 'short'
  });

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'ETHAN Mercados <onboarding@resend.dev>',
        to: ['miguel@miralbellguerin.com'],
        subject: `🔐 Acceso a ETHAN — ${email}`,
        html: `
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; background: #0f1117; color: #e2e8f0; border-radius: 12px;">
            <div style="text-align: center; margin-bottom: 24px;">
              <span style="font-size: 32px;">📊</span>
              <h1 style="margin: 8px 0 0; font-size: 20px; color: #4ade80; letter-spacing: 0.05em;">ETHAN MERCADOS</h1>
            </div>

            <div style="background: #1a1f2e; border: 1px solid #2d3748; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
              <p style="margin: 0 0 4px; font-size: 12px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.08em;">Nuevo acceso detectado</p>
              <p style="margin: 0; font-size: 18px; color: #f1f5f9; font-weight: 600;">${email}</p>
            </div>

            <div style="display: flex; gap: 12px; margin-bottom: 20px;">
              <div style="flex: 1; background: #1a1f2e; border: 1px solid #2d3748; border-radius: 8px; padding: 16px;">
                <p style="margin: 0 0 4px; font-size: 11px; color: #94a3b8; text-transform: uppercase;">Fecha y hora</p>
                <p style="margin: 0; font-size: 14px; color: #e2e8f0;">${fechaStr}</p>
              </div>
            </div>

            <p style="margin: 0; font-size: 12px; color: #64748b; text-align: center; border-top: 1px solid #2d3748; padding-top: 16px;">
              Este es un aviso automático de ETHAN Mercados · No requiere acción
            </p>
          </div>
        `
      })
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('[notify-login] Resend error:', err);
      return res.status(502).json({ error: 'Email delivery failed' });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('[notify-login] fetch error:', err);
    return res.status(500).json({ error: 'Internal error' });
  }
}
