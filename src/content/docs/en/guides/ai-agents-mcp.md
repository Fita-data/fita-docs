---
title: AI agents over MCP
description: Let Claude Desktop, Claude Code, Cursor or another MCP client search and explain your golden records, read only and with personal data masked.
sidebar:
  order: 7
---

`fita mcp` serves the last run of a project over the Model Context Protocol. An agent can then answer "do we already have this supplier?" or "why are these two customers one?" from your golden records, with the source of every value.

The server reads `.fita/` and nothing else: it never runs the rules, never writes, never connects to your sources and never opens a network port. It talks over stdin and stdout with the client that started it.

## Connect a client

Run the domain first, so there is something to serve. Then add the server to your client, with the absolute path of the project.

**Claude Code**

```sh
claude mcp add fita -- fita mcp --project /path/to/customers
```

**Claude Desktop**: in Settings, Developer, Edit Config, add to `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "fita": {
      "command": "fita",
      "args": ["mcp", "--project", "/path/to/customers"]
    }
  }
}
```

**Cursor**: the same block in `.cursor/mcp.json` of your workspace, or `~/.cursor/mcp.json` for every workspace.

If the client cannot find `fita`, give the full path of the binary as `command`, such as `/Users/you/.cargo/bin/fita` (`command -v fita` prints it).

## Tools

| Tool | What the agent can do |
| --- | --- |
| `list_domains` | see the domains, their attributes and sources, and their last run |
| `search_records` | find golden records by tax id, IBAN, phone, email or name |
| `get_record` | read a golden record with the source of each value; a retired id is followed |
| `get_source_ids` | list the source records of a golden record, to look them up in other systems |
| `find_by_source_id` | find the golden record of a record of a source system |
| `explain` | explain a golden record, or a pair of records, as `fita explain` does |
| `list_review_items` | see the pairs waiting for a person; it cannot decide them |
| `check_tax_id` | check a tax id offline with the project's pack |
| `stats` | read the data quality summary of a domain, with the count of each finding, as `fita diagnose` |

## Personal data

Attributes marked `personal: true` in the domain, such as emails and phones, are masked in every answer: `a***@e***.example`. An agent can still find a record by its full email or phone, but it never sees the value. To send them as they are, start the server with `--allow-personal`, and only with a client and a model provider you trust with that data.

The server's logs go to stderr and never contain values.

## Serve fewer domains

```sh
fita mcp --project /path/to/project --domain customers
```

Repeat `--domain` for more. By default every domain of the project is served.

## Fresh data

The server loads the last run when it starts, and again when `fita run` writes a new one, so there is no need to restart it. If the project stops loading, for example after an edit with a mistake, it keeps serving the last one and says so on stderr.
