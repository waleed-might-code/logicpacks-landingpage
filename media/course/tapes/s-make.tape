# Lesson 3 (skills), take 1: write a skill by hand, then export a real Super Skill. A throwaway HOME keeps the real ~/.claude untouched.
Output s-make.mp4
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
Type `rm -rf /tmp/lpA-home /tmp/lpA-work && mkdir -p /tmp/lpA-home /tmp/lpA-work && cd /tmp/lpA-work && export UV_CACHE_DIR="$(uv cache dir)" HOME=/tmp/lpA-home PS1='$ ' && logicpacks(){ uvx -q logicpacks@latest "$@"; } && clear`
Enter
Sleep 1.5s
Show
Type "mkdir -p ~/.claude/skills/commit-message"
Sleep 0.5s
Enter
Sleep 1.2s
Type@14ms `printf -- "---\nname: commit-message\ndescription: Write a git commit message for the staged changes.\n---\nRead git diff --staged. Write one short summary line, then a blank line, then why the change was made.\n" > ~/.claude/skills/commit-message/SKILL.md`
Sleep 0.8s
Enter
Sleep 1.5s
Type "cat ~/.claude/skills/commit-message/SKILL.md"
Sleep 0.5s
Enter
Sleep 5s
Hide
Type "clear"
Enter
Sleep 0.5s
Show
Type "logicpacks superskill export documents-public/pdf-generation"
Sleep 0.5s
Enter
Sleep 14s
Type "ls pdf-generation pdf-generation/scripts"
Sleep 0.5s
Enter
Sleep 3s
Type "head -3 pdf-generation/SKILL.md"
Sleep 0.5s
Enter
Sleep 5s
