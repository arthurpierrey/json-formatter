// JSON Formatter & Validator API — Vercel Serverless Function
// Endpoint: POST /api/format
// RapidAPI-ready: accepts JSON input, returns formatted/minified/validated output

export default function handler(req, res) {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-RapidAPI-Key, X-RapidAPI-Host');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  try {
    const { json, action = 'format', indent = 2 } = req.body || {};

    if (!json && json !== '') {
      return res.status(400).json({
        error: 'Missing required field: json',
        usage: {
          json: 'string — raw JSON to process',
          action: 'string — "format" | "minify" | "validate" (default: "format")',
          indent: 'number — spaces for indentation (default: 2, max: 8)'
        }
      });
    }

    // Parse to validate
    let parsed;
    try {
      parsed = JSON.parse(json);
    } catch (parseErr) {
      return res.status(200).json({
        valid: false,
        error: parseErr.message,
        position: parseErr.message.match(/position (\d+)/)?.[1] || null
      });
    }

    const clampedIndent = Math.min(Math.max(parseInt(indent) || 2, 0), 8);

    switch (action) {
      case 'validate':
        return res.status(200).json({
          valid: true,
          type: Array.isArray(parsed) ? 'array' : typeof parsed,
          keys: typeof parsed === 'object' && parsed !== null ? Object.keys(parsed).length : null,
          length: Array.isArray(parsed) ? parsed.length : null
        });

      case 'minify':
        return res.status(200).json({
          valid: true,
          result: JSON.stringify(parsed),
          originalLength: json.length,
          minifiedLength: JSON.stringify(parsed).length,
          savings: `${(((json.length - JSON.stringify(parsed).length) / json.length) * 100).toFixed(1)}%`
        });

      case 'format':
      default:
        return res.status(200).json({
          valid: true,
          result: JSON.stringify(parsed, null, clampedIndent),
          type: Array.isArray(parsed) ? 'array' : typeof parsed
        });
    }
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error', message: err.message });
  }
}
