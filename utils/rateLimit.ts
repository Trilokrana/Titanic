import rateLimit from "express-rate-limit";
import type { NextApiRequest } from "next";

// Function to get the client's IP address in Next.js requests
const getIP = (req: NextApiRequest): string => {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string") {
    return forwarded.split(",")[0]; // Extract the first IP if multiple are present
  }
  return req.socket?.remoteAddress || "unknown";
};

// Configure rate limiting
const limiter = rateLimit({
  windowMs: 60 * 1000, // 1-minute window
  max: 20, // Limit each IP to 20 requests per windowMs
  keyGenerator: getIP, // Use custom function to get IP
  message: { message: "Too many requests from this IP, please try again later." },
  standardHeaders: true, // Include rate limit info in headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
});

export default limiter;