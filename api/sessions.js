import { list } from '@vercel/blob';

export default async function handler(req, res) {
  try {
    const { blobs } = await list({ prefix: 'sessions.json' });
    if (blobs.length > 0) {
      const response = await fetch(blobs[0].downloadUrl);
      const sessions = await response.json();
      return res.status(200).json(sessions);
    }
    return res.status(200).json([]);
  } catch (error) {
    console.error("Failed to fetch sessions from Blob:", error);
    return res.status(500).json({ error: "Failed to fetch sessions" });
  }
}
