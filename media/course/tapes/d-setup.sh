#!/bin/bash
# Throwaway state for the lesson 11 take (run before `vhs d-review.tape`).
W=${COURSE_WORK:?set COURSE_WORK to the course-media-work dir}
rm -rf /tmp/lpC-notes && cp -R $W/demo/notes-api /tmp/lpC-notes && cd /tmp/lpC-notes
mkdir -p /tmp/lpC-home/bin
printf '#!/bin/sh\nexec uvx -q logicpacks@latest "$@"\n' > /tmp/lpC-home/bin/logicpacks && chmod +x /tmp/lpC-home/bin/logicpacks
HOME=/tmp/lpC-home git config --global user.name demo; HOME=/tmp/lpC-home git config --global user.email demo@example.com
printf "\nexport function countNotes() {\n  return notes.length;\n}\n" >> notes.js
# An obviously fake key, never shown on screen (the hook prints only "sk-…000").
printf 'OPENAI_API_KEY=sk-demo-not-a-real-key-000000000000\n' > .env
printf "export HOME=/tmp/lpC-home PS1='\$ ' GIT_PAGER=cat PATH=/tmp/lpC-home/bin:\$PATH\n" > /tmp/lpC-home/env.sh
