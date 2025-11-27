#!/usr/bin/env bash
# init-from-template-auto.sh
# Auto-run initializer called from package.json postinstall.
# - Idempotent: no-op if .template-initialized exists
# - If no diffs vs template/master -> merge directly into master and push
# - If diffs exist -> merge into a new branch and push the branch (PR recommended)
#
# WARNING: this script performs git operations automatically. Use responsibly.

set -euo pipefail

# Config - change if your template repo or branch differs
TEMPLATE_REMOTE_URL="https://github.com/labradorcouk/react-base-app.git"
TEMPLATE_REMOTE="template"
TEMPLATE_BRANCH="master"

# Helpers
info(){ echo "INFO: $*"; }
warn(){ echo "WARN: $*" >&2; }
die(){ echo "ERROR: $*" >&2; exit 1; }

# Allow bypass (CI or admins)
if [ "${SKIP_TEMPLATE_INIT:-}" = "1" ]; then
  info "SKIP_TEMPLATE_INIT=1 — skipping template initialization."
  exit 0
fi

# If already initialized, exit
if [ -f ".template-initialized" ]; then
  info ".template-initialized found — initialization already completed."
  exit 0
fi

# Ensure we're in a git repo
if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  warn "Not a git repository. Skipping template initialization."
  exit 0
fi

# Enforce clean working tree
if ! git diff --quiet || ! git diff --staged --quiet; then
  warn "You have uncommitted changes. Please commit/stash them and re-run npm install."
  exit 0
fi

# Add template remote if missing
if ! git remote | grep -qx "$TEMPLATE_REMOTE"; then
  info "Adding template remote: $TEMPLATE_REMOTE_URL"
  git remote add "$TEMPLATE_REMOTE" "$TEMPLATE_REMOTE_URL" || die "Failed to add template remote"
fi

# Fetch remotes
info "Fetching origin and template remotes..."
git fetch origin --prune || warn "Failed to fetch origin (continuing)"
git fetch "$TEMPLATE_REMOTE" --prune || die "Failed to fetch template remote $TEMPLATE_REMOTE_URL"

# Ensure master exists locally
if ! git show-ref --verify --quiet refs/heads/master; then
  die "Local branch 'master' not found. Please create 'master' and try again."
fi

# Checkout master and ensure it's up-to-date with origin
git checkout master
if ! git pull --ff-only origin master >/dev/null 2>&1; then
  warn "Could not fast-forward origin/master. Please run 'git pull' and resolve remote differences, then re-run npm install."
  exit 0
fi

# Compare files vs template/master
info "Checking for file differences vs $TEMPLATE_REMOTE/$TEMPLATE_BRANCH..."
DIFF_FILES=$(git diff --name-only --no-renames "$TEMPLATE_REMOTE/$TEMPLATE_BRANCH" -- || true)

if [ -z "$DIFF_FILES" ]; then
  info "No file differences detected. Performing direct merge into master."

  # Merge and allow unrelated histories (safe for template-derived repos)
  if git merge --no-edit --allow-unrelated-histories "$TEMPLATE_REMOTE/$TEMPLATE_BRANCH"; then
    info "Merge succeeded. Attempting to push master to origin..."
    if git push origin master; then
      info "Pushed merged master to origin."

      # Create the stamp file with template commit SHA
      TEMPLATE_COMMIT=$(git rev-parse "$TEMPLATE_REMOTE/$TEMPLATE_BRANCH")
      echo "template:$TEMPLATE_COMMIT" > .template-initialized
      git add .template-initialized && git commit -m "chore: mark repo as template-initialized at $TEMPLATE_COMMIT" || true
      # Try to push the stamp; if push fails, still continue but inform the user
      if git push origin master; then
        info ".template-initialized committed and pushed."
      else
        warn "Could not push .template-initialized to origin (permissions?). The repo is merged locally; please push or create a PR with the stamp."
      fi

      info "Initialization complete."
      exit 0
    else
      warn "Failed to push merged master to origin (lack of permissions?). The merge occurred locally."
      # leave merged state local and instruct user to push or create PR
      warn "Please run: git push origin master or create a branch and open a PR with the merged changes."
      exit 0
    fi
  else
    die "Automatic merge of template/master into master failed. Manual intervention required."
  fi

else
  # Diffs exist: create branch, attempt non-destructive merge into branch, push branch for PR
  TIMESTAMP=$(date +%Y%m%d-%H%M%S)
  SYNC_BRANCH="template-sync/auto-${TIMESTAMP}"
  info "Detected differences vs template (will not auto-merge into master)."
  info "Files that differ (summary):"
  echo "$DIFF_FILES" | sed -n '1,200p'

  info "Creating a new branch $SYNC_BRANCH and merging template there..."
  git checkout -b "$SYNC_BRANCH"

  # Try merge. If conflicts, abort and instruct user.
  if git merge --no-edit "$TEMPLATE_REMOTE/$TEMPLATE_BRANCH"; then
    info "Merged template into $SYNC_BRANCH successfully. Attempting to push branch to origin..."
    if git push origin "$SYNC_BRANCH"; then
      info "Pushed $SYNC_BRANCH to origin. Please create a Pull Request from $SYNC_BRANCH → master to review and merge the template updates."
      exit 0
    else
      warn "Could not push $SYNC_BRANCH to origin (permissions?). The merged branch exists locally as $SYNC_BRANCH. Please push and open a PR."
      exit 0
    fi
  else
    # Merge produced conflicts - reset and inform user
    warn "Merge produced conflicts. Resetting branch to pre-merge state."
    git merge --abort || true
    git checkout master
    git branch -D "$SYNC_BRANCH" || true

    warn "Automatic merge into $SYNC_BRANCH failed due to conflicts."
    echo
    echo "Next steps for the repo owner:"
    echo "  1) Run: git fetch $TEMPLATE_REMOTE"
    echo "  2) Create a sync branch: git checkout -b template-sync/<date>"
    echo "  3) Merge template: git merge $TEMPLATE_REMOTE/$TEMPLATE_BRANCH"
    echo "  4) Resolve conflicts, run tests, push: git push origin template-sync/<date>"
    echo "  5) Open a PR template-sync/<date> -> master and merge after review."
    echo
    exit 0
  fi
fi
