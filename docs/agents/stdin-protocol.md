# Stdin protocol

Scripts must not exist as files:

```sh
cat plan.ds | discript --json
printf 'print(discord.guilds.list())' | discript --output jsonl
discript -e 'print(discord.guilds.list())' --json
```

This is useful for coding harnesses that synthesize a short-lived plan. The process also follows the usual lifecycle: load configuration, connect, execute, write output, and stop unless event handlers keep it alive.
