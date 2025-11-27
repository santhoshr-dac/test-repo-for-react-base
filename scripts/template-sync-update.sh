#!/usr/bin/env bash
# template-sync-update.sh
# Checkout a template-sync branch, merge template/master, handle conflicts interactively.
#
# Usage: ./scripts/template-sync-update.sh
#
# Behavior:
# - Creates branch: template-sync/auto-YYYYmmdd-HHMMSS (or reuse existing)
# - Merges template/master into that branch
# - If conflicts:
#     - Ask user: Manual (m) or Automatic (a)
#     - Manual -> leave conflicts for user to resolve
#     - Automatic -> resolve conflicts by choosing the child repo's version (ours)
# - Push branch and attempt to open a PR using `gh` CLI (if available)
#
# WARNING: Automatic conflict resolution using "ours" will discard incoming template changes
# for conflicted hunks. Always review the PR created by this script.

set -euo pipefail

TEMPLATE_REMOTE_URL="https://github.com/labradorcouk/react-base-app.git"
TEMPLATE_REMOTE="template"
TEMPLATE_BRANCH="master"

# helpers
info(){ echo "INFO: $*"; }
warn(){ echo "WARN: $*" >&2; }
die(){ echo "ERROR: $*" >&2; exit 1; }

# ensure git repo
if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  die "Not a git repository. Run this from the project root."
fi

# ensure clean working tree
if ! git diff --quiet || ! git diff --staged --quiet; then
  die "Working tree not clean. Commit or stash changes before running this script."
fi

# ensure template remote exists (add if needed)
if ! git remote | grep -qx "$TEMPLATE_REMOTE"; then
  info "Adding template remote: $TEMPLATE_REMOTE_URL"
  git remote add "$TEMPLATE_REMOTE" "$TEMPLATE_REMOTE_URL"
fi

info "Fetching remotes..."
git fetch origin --prune || warn "Failed to fetch origin"
git fetch "$TEMPLATE_REMOTE" --prune || die "Failed to fetch template remote"

# ensure local master exists & update it
if ! git show-ref --verify --quiet refs/heads/master; then
  die "Local branch 'master' not found. Create or rename your default branch to 'master' before running."
fi
git checkout master
git pull --ff-only origin master || die "Cannot fast-forward master. Resolve remote issues before continuing."

# create a timestamped sync branch
TS=$(date +%Y%m%d-%H%M%S)
SYNC_BRANCH="template-sync/auto-${TS}"
info "Creating sync branch: $SYNC_BRANCH"
git checkout -b "$SYNC_BRANCH"

# attempt merge
info "Merging $TEMPLATE_REMOTE/$TEMPLATE_BRANCH into $SYNC_BRANCH..."
if git merge --no-edit "$TEMPLATE_REMOTE/$TEMPLATE_BRANCH"; then
  info "Merge completed cleanly (no conflicts)."
  # push and create PR
  if git push -u origin "$SYNC_BRANCH"; then
    info "Pushed $SYNC_BRANCH to origin."
    # try to create PR with gh
    if command -v gh >/dev/null 2>&1; then
      info "Creating PR using gh..."
      gh pr create --base master --head "$SYNC_BRANCH" --title "Template sync: merge ${TEMPLATE_REMOTE}/${TEMPLATE_BRANCH} -> ${SYNC_BRANCH}" --body "Automated template sync branch created by scripts/template-sync-update.sh"
      info "PR created. Please review and merge."
      exit 0
    else
      info "gh CLI not found. Open a PR from $SYNC_BRANCH -> master in the GitHub web UI."
      exit 0
    fi
  else
    warn "Push failed (permissions?). The branch exists locally as $SYNC_BRANCH. Push manually and open a PR."
    exit 0
  fi
else
  warn "Merge resulted in conflicts. Detecting conflicted files..."
  # list conflicted files
  CONFLICTED=$(git diff --name-only --diff-filter=U || true)
  echo "Conflicted files:"
  echo "$CONFLICTED"
  echo

  # ask user how to proceed
  echo "How do you want to resolve conflicts?"
  echo "  [m] Manual - I'll resolve conflicts myself (script will exit and leave conflict state)."
  echo "  [a] Automatic - Keep ALL current changes from this repo (choose 'ours') for conflicted files."
  read -r -p "Choose [m/a] (default m): " CHOICE
  CHOICE=${CHOICE:-m}

  if [ "$CHOICE" = "m" ] || [ "$CHOICE" = "M" ]; then
    warn "Manual resolution selected. The repo is in a conflicted merge state on branch $SYNC_BRANCH."
    warn "Please resolve conflicts (edit files), then run:"
    echo
    echo "  git add <file1> <file2> ..."
    echo "  git commit -m \"chore: resolve template merge conflicts\""
    echo "  git push origin $SYNC_BRANCH"
    echo "  # then open PR from $SYNC_BRANCH -> master"
    echo
    die "Left in conflicted state for manual resolution."
  fi

  if [ "$CHOICE" = "a" ] || [ "$CHOICE" = "A" ]; then
    info "Automatic resolution: choosing the 'current repo' changes (ours) for all conflicted files."
    # For each conflicted file, mark as ours and add
    # Note: 'git checkout --ours <file>' requires being in a conflicted merge state
    set +e
    for f in $CONFLICTED; do
      info "Resolving $f as OURS (keeping local child repo changes)..."
      git checkout --ours -- "$f" >/dev/null 2>&1 || {
        warn "Failed to checkout --ours for $f; trying fallback to keep current file."
        # fallback: keep current content on disk and add it
      }
      git add -- "$f" || die "Failed to add $f"
    done
    set -e

    info "All conflicted files marked as 'ours' and added. Finalizing commit..."
    git commit -m "chore: resolve template merge conflicts (auto: keep current repo changes)" || die "Failed to commit resolved conflicts"
    info "Committed merge conflict resolution."

    # push branch
    if git push -u origin "$SYNC_BRANCH"; then
      info "Pushed $SYNC_BRANCH to origin."
      # create PR
      if command -v gh >/dev/null 2>&1; then
        info "Creating PR using gh..."
        gh pr create --base master --head "$SYNC_BRANCH" --title "Template sync: merge ${TEMPLATE_REMOTE}/${TEMPLATE_BRANCH} -> ${SYNC_BRANCH}" --body "Automated template sync branch (auto-resolved conflicts by preferring child repo changes). Please review."
        info "PR created. Please review and merge."
        exit 0
      else
        info "gh CLI not found. Open a PR from $SYNC_BRANCH -> master in the GitHub web UI."
        exit 0
      fi
    else
      warn "Failed to push $SYNC_BRANCH to origin (permissions?). The merged branch exists locally."
      warn "Please push and open a PR manually."
      exit 0
    fi
  fi

  # default fallback
  die "Unknown choice. Exiting."
fi
