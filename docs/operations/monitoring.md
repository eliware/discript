# Monitoring

Use a bounded, read-only health script to check authentication, guild visibility, and channel access. Monitor exit status, structured error codes, connection lifetime, rate limits, and API failures.

For daemons, monitor the local socket and every MCP listener, such as TLS handshakes and authentication failures. Record request elapsed time, active sessions, reconnects, rejected approvals, output truncation, and clean shutdowns. A connected client does not prove every operation is approved.
