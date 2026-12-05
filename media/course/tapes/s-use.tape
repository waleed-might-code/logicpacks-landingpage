# Lesson 3 (skills), take 2: a real agent uses the skill. Prep (not recorded): cp -R demo-notes-api /tmp/lpA-notes, git init + commit,
# put the same SKILL.md in /tmp/lpA-notes/.claude/skills/commit-message/, add '.claude/' to .git/info/exclude, add a /health line to server.js, git add server.js,
# and start claude there once to accept the folder trust dialog.
Output s-use.mp4
Set Shell bash
Set FontSize 26
Set FontFamily "Menlo"
Set Width 1280
Set Height 720
Set Padding 28
Set Framerate 30
Set TypingSpeed 45ms
Set Theme { "name": "lp", "black": "#181818", "red": "#e06c75", "green": "#9ece6a", "yellow": "#e0af68", "blue": "#7aa2f7", "magenta": "#bb9af7", "cyan": "#7dcfff", "white": "#ececea", "brightBlack": "#6f6f6d", "brightRed": "#e06c75", "brightGreen": "#9ece6a", "brightYellow": "#e0af68", "brightBlue": "#7aa2f7", "brightMagenta": "#bb9af7", "brightCyan": "#7dcfff", "brightWhite": "#ffffff", "background": "#141413", "foreground": "#ececea", "selection": "#2c2c2c", "cursor": "#ececea" }
Hide
Type `cd /tmp/lpA-notes && export PS1='$ ' && claude(){ command claude --setting-sources project --strict-mcp-config --model sonnet --permission-mode default --allowedTools "Skill" "Bash(git diff:*)" "Bash(git status:*)" "$@"; } && clear`
Enter
Sleep 1s
Show
Type "git status --short"
Sleep 0.5s
Enter
Sleep 1.5s
Type "claude"
Enter
Sleep 8s
Type "write a commit message"
Sleep 1s
Enter
Sleep 45s
