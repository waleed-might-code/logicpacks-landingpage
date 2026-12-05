Output l7-mocks.mp4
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
Type `rm -rf /tmp/lpB7 && mkdir -p /tmp/lpB7 && cd /tmp/lpB7 && export HOME=/tmp/lpB-home LP_HOME=/tmp/lpB-home/.lp7 LP_MASTER_BACKEND=file LP_NO_UPDATE_CHECK=1 LP_NO_NOTICES=1 LP_BIN="uvx -q logicpacks@latest" PS1='$ ' && clear`
Enter
Sleep 1.5s
Show
Sleep 0.8s
Type "uvx logicpacks@latest add github.com/waleedsworld/ai-seo-tool --clone"
Sleep 0.6s
Enter
Sleep 22s
Type "cd ai-seo-tool && head -14 LOGICPACKS.md"
Sleep 0.6s
Enter
Sleep 6s
Hide
Type "clear"
Enter
Sleep 0.5s
Show
Type "./lp-mock.sh &"
Sleep 0.6s
Enter
Sleep 7s
Enter
Type "source .env.lp"
Enter
Sleep 1s
Type `curl -s -X POST localhost:4010/generic/customers -H "Authorization: Bearer $KIRO_API_KEY" -d '{"name":"Test Customer"}' | cut -c1-80`
Sleep 0.6s
Enter
Sleep 4s
Type `curl -s localhost:4010/generic/customers -H "Authorization: Bearer $KIRO_API_KEY" | python3 -m json.tool | grep name`
Sleep 0.6s
Enter
Sleep 5s
Hide
Type `kill %1`
Enter
Sleep 1s
