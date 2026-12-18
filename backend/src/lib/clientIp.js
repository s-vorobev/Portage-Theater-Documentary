// Railway's edge proxy sets X-Real-IP to the caller's address. Unlike
// X-Forwarded-For, a client can't prepend fake entries to it, so it is safe to
// rate limit on. Without a proxy (local dev) we fall back to the socket address.
export function getClientIp(req) {
  return req.get('x-real-ip') || req.socket.remoteAddress
}
