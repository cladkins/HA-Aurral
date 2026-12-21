#!/usr/bin/env python3
"""Small client for Aurral's plugin MCP server, for plugin development.

Aurral exposes the server at <your Aurral>/api/mcp. Create a developer key in
Aurral, then:

  export AURRAL_MCP_URL=http://aurral.local:3001/api/mcp
  export AURRAL_TOKEN=aurral_dev_...        # or put it in a .token file

  tools/aurral_plugin.py docs                              print the plugin API reference
  tools/aurral_plugin.py list                              installed plugins and their state
  tools/aurral_plugin.py push plugins/save-plays           write a plugin folder to Aurral
  tools/aurral_plugin.py test save-plays test              call one exported function
  tools/aurral_plugin.py test save-plays events.track.played tests/save-plays/inputs/play-dry-run.json
  tools/aurral_plugin.py logs save-plays                   recent log lines

Aurral refuses `push` while the plugin is turned on. Turn it off in
Settings > Plugins, push, then turn it back on.

The token is read from AURRAL_TOKEN, or from a .token file in the current
folder or next to this script. Both .token locations are git-ignored.
"""
import json
import os
import sys
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))


def mcp_url():
    url = os.environ.get("AURRAL_MCP_URL", "").strip()
    if not url:
        sys.exit("Set AURRAL_MCP_URL, like http://aurral.local:3001/api/mcp")
    if not url.startswith(("http://", "https://")):
        sys.exit("AURRAL_MCP_URL must start with http:// or https://")
    return url


def token():
    value = os.environ.get("AURRAL_TOKEN", "").strip()
    if value:
        return value
    for folder in (os.getcwd(), HERE):
        path = os.path.join(folder, ".token")
        if os.path.isfile(path):
            with open(path) as handle:
                return handle.read().strip()
    sys.exit("Set AURRAL_TOKEN or create a .token file")


def tool(name, arguments):
    """Call one MCP tool and return its text answer."""
    body = json.dumps({
        "jsonrpc": "2.0",
        "id": 1,
        "method": "tools/call",
        "params": {"name": name, "arguments": arguments},
    }).encode()
    request = urllib.request.Request(mcp_url(), data=body, headers={
        "Authorization": f"Bearer {token()}",
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
    })
    with urllib.request.urlopen(request, timeout=180) as response:
        answer = json.loads(response.read().decode())
    if "error" in answer:
        return "ERROR " + json.dumps(answer["error"], indent=2)
    result = answer["result"]
    text = "\n".join(part.get("text", "") for part in result.get("content", []))
    return ("TOOL ERROR\n" if result.get("isError") else "") + text


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    command = sys.argv[1]
    if command == "docs":
        print(tool("plugin_docs", {}))
    elif command == "list":
        print(tool("list_plugins", {}))
    elif command == "push" and len(sys.argv) > 2:
        folder = sys.argv[2]
        with open(os.path.join(folder, "manifest.json")) as handle:
            manifest = json.load(handle)
        with open(os.path.join(folder, "index.js")) as handle:
            code = handle.read()
        print(tool("write_plugin", {"id": manifest["id"], "manifest": manifest, "code": code}))
    elif command == "test" and len(sys.argv) > 3:
        arguments = {"id": sys.argv[2], "path": sys.argv[3]}
        if len(sys.argv) > 4:
            with open(sys.argv[4]) as handle:
                arguments["input"] = json.load(handle)
        print(tool("test_plugin", arguments))
    elif command == "logs" and len(sys.argv) > 2:
        print(tool("plugin_logs", {"id": sys.argv[2], "limit": 50}))
    else:
        sys.exit(__doc__)


if __name__ == "__main__":
    main()
