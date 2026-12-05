Output d-review.mp4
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
Type `cd /tmp/lpC-notes && . /tmp/lpC-home/env.sh && clear`
Enter
Sleep 3s
Show
Sleep 1s
Type "git diff --stat"
Sleep 0.5s
Enter
Sleep 3s
Type "logicpacks scan --install-hook"
Sleep 0.5s
Enter
Sleep 6s
Type "git add -A"
Sleep 0.4s
Enter
Sleep 1.5s
Type `git commit -m "count notes"`
Sleep 0.5s
Enter
Sleep 8s
Type "git rm --cached -q .env"
Sleep 0.4s
Enter
Sleep 1.5s
Type "echo .env >> .gitignore"
Sleep 0.4s
Enter
Sleep 1.5s
Type `git add -A && git commit -m "count notes"`
Sleep 0.5s
Enter
Sleep 8s
