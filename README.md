# crisp-cli

A command-line interface for [Crisp](https://crisp.chat) customer messaging. List conversations, search, chat, reply, add notes, manage metadata, and more — all from the terminal.

## Setup

```bash
bun install
```

### Configure credentials

Get your plugin **Token Identifier** and **Token Key** from the [Crisp Marketplace](https://marketplace.crisp.chat/), and your **Website ID** from your Crisp dashboard URL.

```bash
bun run index.ts config --identifier <TOKEN_ID> --key <TOKEN_KEY> --website-id <WEBSITE_ID>
```

Verify with:

```bash
bun run index.ts config --show
bun run index.ts website
```

Config is stored at `~/Library/Preferences/crisp-cli-nodejs/config.json`.

## Commands

### Conversations

```bash
crisp list                        # List conversations (page 1)
crisp list -p 2                   # Page 2
crisp list --unread               # Only unread
crisp list --unresolved           # Only unresolved/pending
crisp list --resolved             # Only resolved
crisp list --assigned <user_id>   # Assigned to specific operator
crisp list --unassigned           # Unassigned only
crisp list --newest               # Sort by creation date
crisp list --updated              # Sort by last update
crisp list -s "billing"           # Quick search
```

### Search

```bash
crisp search "refund"             # Full-text search across conversations
crisp search "refund" -p 2        # Page 2 of results
```

### View conversation

```bash
crisp show <session_id>           # Conversation details (state, meta, location)
crisp chat <session_id>           # View message history
crisp chat <session_id> -n 3     # Load 3 batches (for longer history)
```

### Reply & notes

```bash
crisp reply <session_id> "Thanks, looking into it!"   # Send reply as operator
crisp note <session_id> "Internal: check billing"      # Add private note (not visible to visitor)
```

### Manage state

```bash
crisp resolve <session_id>        # Mark as resolved
crisp unresolve <session_id>      # Reopen conversation
crisp read <session_id>           # Mark as read
crisp assign <session_id> <user_id>  # Assign to operator
```

### Metadata

```bash
crisp meta <session_id>                          # View metadata
crisp meta <session_id> --set-nickname "John"    # Update nickname
crisp meta <session_id> --set-email "j@x.com"   # Update email
crisp meta <session_id> --set-phone "+1234"      # Update phone
crisp meta <session_id> --set-subject "Billing"  # Update subject
crisp meta <session_id> --add-segment "vip"      # Add segment tag
crisp meta <session_id> --set-note "Follow up"   # Set data note
```

### People & operators

```bash
crisp people                      # List contacts
crisp people -p 2                 # Page 2
crisp person <people_id>          # View contact profile
crisp operators                   # List all operators
crisp website                     # Show website info
```

## JSON mode

Add `--json` before any command for structured JSON output (for AI agents, scripts, or piping):

```bash
crisp --json list                 # Array of conversation objects
crisp --json search "refund"      # Array of matching conversations
crisp --json chat <session_id>    # { session_id, meta, messages }
crisp --json show <session_id>    # Full conversation object
crisp --json meta <session_id>    # Full metadata object
crisp --json reply <id> "msg"     # { session_id, fingerprint, status }
crisp --json note <id> "msg"      # { session_id, fingerprint, status }
crisp --json resolve <id>         # { session_id, state }
crisp --json operators            # Array of operator objects
crisp --json website              # Website object
```

Pipe to `jq`, `python3`, or any tool:

```bash
crisp --json list | jq '.[].meta.nickname'
crisp --json chat <id> | jq '.messages[] | select(.type == "note")'
```

## Session ID shortcuts

You don't need to type full UUIDs. Use the prefix shown in `list` output:

```bash
crisp chat session_1cd8f685       # Matches session_1cd8f685-2dee-4c04-...
```

## Tech

- [Bun](https://bun.sh) + TypeScript
- [Commander.js](https://github.com/tj/commander.js) for CLI parsing
- [Chalk](https://github.com/chalk/chalk) for terminal colors
- [Crisp REST API v1](https://docs.crisp.chat/references/rest-api/v1/)
