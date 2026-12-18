# Events and daemons

add handlers with `on("messageCreate") { ... }`. Handler scripts remain connected until stopped. Use `--timeout` for bounded automation and make sure that handlers do not run unapproved mutations on every event.

For repeated agent commands, keep the Gateway connection in a shared broker without starting a new client for every invocation:

```sh
discript daemon start
discript --broker script.ds
discript daemon status
discript daemon stop
```

The broker endpoint is derived from a hash of the token and contains no token material. A second `daemon start` for the same token fails with `BROKER_ALREADY_RUNNING`. The existing broker continues to run. Broker requests have a finite timeout, and all broker shutdown paths close the Discord client and remove the endpoint.

If the broker returns an invalid response, the client reports `BROKER_INVALID_RESPONSE`.
