import { get } from '@vercel/blob';

export default async function handler(req, res) {
  try {
    const result = await get('sessions.json', { access: 'private' });
    if (!result) {
      return res.status(200).json([]);
    }
    
    // Read the stream into text and parse it
    const text = await new Response(result.stream).text();
    const sessions = JSON.parse(text);
    return res.status(200).json(sessions);
    return res.status(200).json([]);
  } catch (error) {
    console.error("Failed to fetch sessions from Blob:", error);
    return res.status(500).json({ error: "Failed to fetch sessions" });
  }
}
