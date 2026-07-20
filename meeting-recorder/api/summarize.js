// Vercel serverless function (Node.js runtime).
// Single Claude API call, server-side key, structured + concise output to keep tokens low.
// No dependencies: talks to the Anthropic REST API directly via fetch.

const SYSTEM_PROMPT = `Tu rédiges des comptes-rendus de réunion en français à partir d'une transcription brute issue de reconnaissance vocale (donc imparfaite, avec hésitations et répétitions).

Réponds UNIQUEMENT en Markdown, avec exactement cette structure, sans texte avant ni après :

## Résumé
(3 à 5 phrases maximum, l'essentiel seulement)

## Décisions
- ...

## Actions
- [Responsable ou "Non précisé"] Action — échéance si mentionnée, sinon "Non précisée"

## Points de vigilance / Questions ouvertes
- ...

Règles strictes :
- Sois synthétique : ne recopie jamais la transcription, ne paraphrase pas en boucle.
- Ignore hésitations, répétitions et erreurs de transcription évidentes.
- N'invente aucune information absente de la transcription.
- Si une section n'a rien à afficher, écris "- Aucune".`;

const MAX_TRANSCRIPT_CHARS = 200000; // ~ generous safety cap, well within model context
const DEFAULT_MODEL = 'claude-haiku-4-5-20251001';

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Méthode non autorisée.' });
    return;
  }

  const appSecret = process.env.APP_SECRET;
  if (appSecret) {
    const provided = req.headers['x-app-secret'];
    if (provided !== appSecret) {
      res.status(401).json({ error: "Clé d'accès invalide." });
      return;
    }
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    res.status(500).json({ error: 'ANTHROPIC_API_KEY non configurée sur le serveur.' });
    return;
  }

  const { transcript, title, durationSec, dateISO } = req.body || {};
  if (!transcript || typeof transcript !== 'string' || !transcript.trim()) {
    res.status(400).json({ error: 'Transcription vide.' });
    return;
  }
  if (transcript.length > MAX_TRANSCRIPT_CHARS) {
    res.status(400).json({ error: 'Transcription trop longue.' });
    return;
  }

  // Output budget scales lightly with input size but stays capped —
  // a meeting summary never needs to be long, regardless of meeting length.
  const maxTokens = Math.min(1600, 700 + Math.floor(transcript.length / 8));

  const userMessage = [
    `Titre: ${title || 'Réunion'}`,
    `Date: ${dateISO || ''}`,
    `Durée: ${durationSec ? Math.round(durationSec / 60) + ' min' : ''}`,
    '',
    'Transcription:',
    transcript.trim(),
  ].join('\n');

  try {
    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: process.env.CLAUDE_MODEL || DEFAULT_MODEL,
        max_tokens: maxTokens,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: userMessage }],
      }),
    });

    const data = await upstream.json();

    if (!upstream.ok) {
      res.status(upstream.status).json({ error: data.error?.message || 'Erreur API Anthropic.' });
      return;
    }

    const summary = (data.content || []).map((b) => b.text || '').join('').trim();
    res.status(200).json({ summary });
  } catch (err) {
    res.status(502).json({ error: 'Impossible de contacter l\'API Anthropic.' });
  }
};
