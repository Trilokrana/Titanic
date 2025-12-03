declare module "express-rate-limit" {
  interface RateLimitOptions {
    windowMs?: number;
    max?: number | ((req: any) => number);
    message?: string | object;
    standardHeaders?: boolean;
    legacyHeaders?: boolean;
    skip?: (req: any) => boolean;
    keyGenerator?: (req: any) => string;
  }
  function rateLimit(options?: RateLimitOptions): (req: any, res: any, next: any) => void;
  export default rateLimit;
}

