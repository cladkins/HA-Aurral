# HA-Aurral

Add-ons that connect [Aurral](https://github.com/lklynet/aurral), a self-hosted music server, with [Home Assistant](https://www.home-assistant.io/).

This is a community project. It is not part of Aurral or Home Assistant.

## What's here

| Part | Status | What it is |
| --- | --- | --- |
| [Save plays](plugins/save-plays/) | Available | An Aurral plugin that saves every song people play to your Library, including songs played on Home Assistant speakers, and can seed the Library from each user's Spotify import. |
| Home Assistant integration | Planned | Aurral inside Home Assistant. |
| Dashboard card | Planned | An Aurral card for Home Assistant dashboards. |

## Install the Aurral plugin

In Aurral, open **Settings > Plugins**, paste `https://github.com/cladkins/HA-Aurral`, and choose **Save plays**. The plugin's [README](plugins/save-plays/README.md) covers settings and what to know before you turn it on.

## Layout

```
plugins/     Aurral plugins. Each folder is one plugin and holds everything it needs.
tests/       Tests that run without an Aurral or Home Assistant server.
tools/       Helper scripts for plugin development.
```

Run the tests with:

```sh
node tests/check-plugins.mjs
node tests/save-plays/run.mjs
```

Every pull request runs these tests and a CodeQL security scan.

## License

MIT. See [LICENSE](LICENSE).
