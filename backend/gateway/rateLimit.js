import { randomUUID } from "node:crypto";
import { isIP } from "node:net";
import cookieParser from "cookie-parser";

// Redis owns the clock and the entire prune/check/insert operation. Only
// admitted requests occupy the window, even across multiple gateway replicas.
const slidingWindow = `
  local time = redis.call('TIME')
  local now = time[1] * 1000 + math.floor(time[2] / 1000)
  local window = tonumber(ARGV[1])
  local limit = tonumber(ARGV[2])
  redis.call('ZREMRANGEBYSCORE', KEYS[1], '-inf', now - window)
  local count = redis.call('ZCARD', KEYS[1])
  if count >= limit then
    local release = redis.call('ZRANGE', KEYS[1], count-limit, count-limit, 'WITHSCORES')
    return {0, tonumber(release[2]) + window - now}
  end
  redis.call('ZADD', KEYS[1], now, ARGV[3])
  redis.call('PEXPIRE', KEYS[1], window)
  return {limit - count - 1, 0}
`;

function positiveInteger(value, name) {
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < 1) throw new Error("Invalid " + name);
  return n;
}

function clientIP(req) {
  const ip = req.ip;
  if (isIP(ip) === 4) return ip;
  if (isIP(ip) === 6) {
    // Canonicalize compressed IPv6 and IPv4-mapped addresses.
    const normalized = new URL("http://[" + ip.split("%")[0] + "]").hostname;
    const mapped = normalized.match(/^\[::ffff:([a-f0-9]+):([a-f0-9]+)\]$/);
    if (mapped)
      return mapped
        .slice(1)
        .flatMap((hex) => {
          const n = parseInt(hex, 16);
          return [n >> 8, n & 255];
        })
        .join(".");
    return normalized;
  }
  return null;
}

export function installRateLimits(app, redis, env = process.env) {
  const windowMs =
    positiveInteger(
      env.GATEWAY_WINDOW_SECONDS ?? 60,
      "GATEWAY_WINDOW_SECONDS",
    ) * 1000;
  const auth = positiveInteger(
    env.GATEWAY_AUTH_LIMIT ?? 60,
    "GATEWAY_AUTH_LIMIT",
  );
  const agent = positiveInteger(
    env.GATEWAY_AGENT_LIMIT ?? 20,
    "GATEWAY_AGENT_LIMIT",
  );
  if (env.GATEWAY_TRUSTED_PROXIES)
    app.set("trust proxy", env.GATEWAY_TRUSTED_PROXIES);

  function limit(scope, maximum) {
    return async (req, res, next) => {
      let remaining, wait;
      try {
        let identity;
        if (scope === "auth") {
          identity = clientIP(req);
          if (!identity)
            return res.status(400).json({ message: "Invalid client address" });
        } else {
          if (
            ["GET", "HEAD"].includes(req.method) &&
            /^\/(healthz|download\/[^/]+)\/?$/i.test(req.path)
          )
            return next();
          const session = req.cookies.session;
          if (
            typeof session === "string" &&
            session.length > 0 &&
            session.length <= 128
          )
            identity = await redis.get("session-" + session);
          if (!identity)
            return res.status(401).json({ message: "Please sign in" });
        }
        [remaining, wait] = await redis.eval(
          slidingWindow,
          1,
          "gateway:rate:" + scope + ":" + identity,
          windowMs,
          maximum,
          randomUUID(),
        );
      } catch {
        return res
          .status(503)
          .json({
            message: "Rate limit service unavailable. Please try again.",
          });
      }
      res.set("X-RateLimit-Limit", String(maximum));
      res.set("X-RateLimit-Remaining", String(remaining));
      if (wait > 0) {
        const seconds = Math.ceil(wait / 1000);
        return res
          .set("Retry-After", String(seconds))
          .status(429)
          .json({
            message:
              "Rate limit reached. Try again in " + seconds + " seconds.",
          });
      }
      next();
    };
  }
  app.use("/auth", limit("auth", auth));
  app.use("/agent", cookieParser(), limit("agent", agent));
}
