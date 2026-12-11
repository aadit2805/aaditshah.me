#!/bin/bash
export PATH="/opt/homebrew/bin:$HOME/.local/bin:$PATH"
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

SOURCE="$HOME/Resume/Aadit_Shah_Resume.pdf"
REPO_DIR="$HOME/Code/aaditshah.me"
DEST="$REPO_DIR/public/resume.pdf"
LOG_FILE="$HOME/Library/Logs/resume-sync/resume-sync.log"

log() { echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" >> "$LOG_FILE"; }
notify() { command -v terminal-notifier >/dev/null && terminal-notifier -title "Resume Sync" -message "$1" -ignoreDnD -sound default || true; }

notify "Resume change detected..."
log "Script triggered"

[ -f "$SOURCE" ] || { log "ERROR: Source file not found: $SOURCE"; exit 1; }
if [ -f "$DEST" ] && [ "$(md5 -q "$SOURCE")" = "$(md5 -q "$DEST")" ]; then
  log "No changes detected, skipping sync"; exit 0
fi

mkdir -p "$(dirname "$LOG_FILE")"
log "Starting resume sync..."
cp "$SOURCE" "$DEST" || { log "ERROR: Failed to copy file"; exit 1; }
log "Copied resume to codebase"

cd "$REPO_DIR"
git add public/resume.pdf
if git commit -m "Update resume" -m "Auto-synced from ~/Resume/Aadit_Shah_Resume.pdf"; then
  git push origin main && log "Pushed to git"
else
  log "No git changes to commit (or commit failed)"
fi

vercel --prod --yes || { log "ERROR: Vercel deployment failed"; exit 1; }
log "Resume sync completed successfully"
notify "Resume updated and deployed to aaditshah.me"
