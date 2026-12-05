Output a-explain.mp4
Set Shell bash
Set FontSize 20
Set FontFamily "Menlo"
Set Width 1280
Set Height 720
Set Padding 28
Set Framerate 30
Set TypingSpeed 45ms
Set Theme { "name": "lp", "black": "#181818", "red": "#e06c75", "green": "#9ece6a", "yellow": "#e0af68", "blue": "#7aa2f7", "magenta": "#bb9af7", "cyan": "#7dcfff", "white": "#ececea", "brightBlack": "#6f6f6d", "brightRed": "#e06c75", "brightGreen": "#9ece6a", "brightYellow": "#e0af68", "brightBlue": "#7aa2f7", "brightMagenta": "#bb9af7", "brightCyan": "#7dcfff", "brightWhite": "#ffffff", "background": "#141413", "foreground": "#ececea", "selection": "#2c2c2c", "cursor": "#ececea" }
Hide
Type `cd /tmp/notes-api && export PS1='$ ' && claude(){ command claude --setting-sources project --strict-mcp-config --disable-slash-commands --model sonnet --permission-mode default --tools "Read,Glob,Grep" "$@"; } && clear`
Enter
Sleep 1s
Show
Type "ls"
Enter
Sleep 1.5s
Type "claude"
Enter
Sleep 7s
Type "Explain what this project does and how to run it. Do not change any files."
Sleep 1s
Enter
Sleep 75s
Screenshot a-end.png
