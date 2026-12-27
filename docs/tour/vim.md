---
description: "Format D2 files on save, validate a diagram and open an ASCII preview in Vim or Neovim."
---

# Vim plugin

Install the [D2 CLI](./install.md) and the official
[D2 plugin for Vim and Neovim](https://github.com/d2lang/d2-vim).
If you use vim-plug, add this line to your plugin list.

```vim
Plug 'd2lang/d2-vim'
```

The plugin provides syntax highlighting and indentation. It runs `d2 fmt`
when you save a D2 file. To turn off automatic formatting, set
`let g:d2_fmt_autosave = 0` in your Vim configuration.

| Command | Action |
| --- | --- |
| `:D2Fmt` | Format the current buffer. |
| `:D2FmtToggle` | Toggle formatting on save. |
| `:D2Validate` | Show errors and warnings for the current diagram. |
| `:D2Preview` | Open an [ASCII preview](./exports.md#ascii) in a split window. |
