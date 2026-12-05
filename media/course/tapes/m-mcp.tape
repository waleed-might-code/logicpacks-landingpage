# Lesson 4 (mcp): add the remote server, list it, then a real tool call. `claude mcp add/list` run against a throwaway CLAUDE_CONFIG_DIR;
# the session itself loads only that one server (--strict-mcp-config --mcp-config). Prep: mkdir /tmp/lpA-mcp && git init, start claude there once (trust dialog).
# The three Enters approve the tool prompts (fixed sleeps; check the contact sheet).
Output m-mcp.mp4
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
Type `rm -rf /tmp/lpA-cfg && mkdir -p /tmp/lpA-cfg && cd /tmp/lpA-mcp && export PS1='$ ' && claude(){ if [ "$1" = mcp ]; then CLAUDE_CONFIG_DIR=/tmp/lpA-cfg command claude "$@"; else command claude --setting-sources project --disable-slash-commands --model sonnet --permission-mode default --strict-mcp-config --mcp-config '{"mcpServers":{"logicpacks":{"type":"http","url":"https://mcp.logicpacks.io/mcp"}}}' "$@"; fi; } && clear`
Enter
Sleep 1s
Show
Type "claude mcp add --transport http logicpacks https://mcp.logicpacks.io/mcp"
Sleep 0.5s
Enter
Sleep 5s
Type "claude mcp list"
Sleep 0.5s
Enter
Sleep 9s
Type "claude"
Enter
Sleep 9s
Type "Use the logicpacks tools to look up the repo Tech-Realm/pack-protocol as a pack."
Sleep 1s
Enter
Sleep 22s
Screenshot m-1.png
Enter
Sleep 12s
Screenshot m-2.png
Enter
Sleep 12s
Screenshot m-3.png
Enter
Sleep 40s
Screenshot m-4.png
