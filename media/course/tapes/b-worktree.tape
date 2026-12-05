Output b-worktree.mp4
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
Type `cd /tmp/notes-api && export PS1='$ ' && claude(){ command claude --setting-sources project --strict-mcp-config --disable-slash-commands --model sonnet --permission-mode default --allowedTools "Bash(npm test)" "Bash(npm test:*)" "Bash(node --test:*)" "$@"; } && clear`
Enter
Sleep 1s
Show
Type "git worktree add ../notes-agent -b agent/first-task"
Enter
Sleep 2.5s
Type "cd ../notes-agent"
Enter
Sleep 1s
Type "claude"
Enter
Sleep 7s
Type `Add a GET /health endpoint that returns {"ok": true}. Then run the tests.`
Sleep 1s
Enter
Sleep 36s
Screenshot b-ask.png
Enter
Sleep 50s
Screenshot b-done.png
Type "/exit"
Sleep 1s
Enter
Sleep 3s
Type "git diff main"
Enter
Sleep 4s
Screenshot b-diff.png
Type "git worktree list"
Enter
Sleep 3s
