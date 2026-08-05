export default async function handler(req, res) {
  const BASE_URL = "https://ptqtimingapi-a2rl-dev.paceteq.net";
  const AUTH_TOKEN = process.env.API_AUTH_TOKEN || "";
  const AUTH = "Basic " + Buffer.from(AUTH_TOKEN).toString("base64");

  // Extract the target path by removing the '/api' prefix
  const targetPath = req.url.replace(/^\/api/, '');
  const targetUrl = `${BASE_URL}${targetPath}`;
  
  try {
    const response = await fetch(targetUrl, {
      method: req.method,
      headers: {
        "Accept": "application/json",
        "Authorization": AUTH
      },
      cache: "no-store"
    });

    const data = await response.text();
    
    // Copy the content-type header from the destination server
    const contentType = response.headers.get('content-type');
    if (contentType) {
      res.setHeader('Content-Type', contentType);
    }
    
    // Aggressively prevent Vercel CDN and browser from caching the live timing data
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    
    // Send the proxied response back to the client
    res.status(response.status === 304 ? 200 : response.status).send(data);
  } catch (error) {
    console.error("Proxy error:", error);
    res.status(500).json({ error: "Failed to proxy request" });
  }
}
