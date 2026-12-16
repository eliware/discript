# `shell completion`

Create `shell completion` code for the shell you use:

```sh
discript completion bash > ~/.local/share/discript-completion.bash
discript completion zsh > ~/.zfunc/_discript
discript completion fish > ~/.config/fish/completions/discript.fish
```

Load the Bash output from your shell profile or save Zsh/Fish output in the `shell completion` directory. Examine created code before installing it into a shared profile. `Shell completion` covers the command catalog, not dynamic Discord IDs or names.

Use `discript commands list --json` when an agent requires authoritative command discovery without `shell completion`.
