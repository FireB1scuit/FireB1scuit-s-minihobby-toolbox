# Adding a project to the toolbox

This folder holds everything needed to bring a new project under Fire's Toolbox.

- [toolbox-integrate/THEME.md](toolbox-integrate/THEME.md) explains what ties the tools together: the idea, the colours, the type, the logos and the way the pages talk.
- [toolbox-integrate/SKILL.md](toolbox-integrate/SKILL.md) is the work itself, step by step, written as a Claude Code skill. It reads just as well as a checklist for doing it by hand.

## The command

Install it once per computer:

```
node usage/install.mjs
```

That puts a link to `usage/toolbox-integrate` in `~/.claude/skills`, so the command works in every project and always follows this folder. Start a new Claude Code session, then:

```
/toolbox-integrate E:\path\to\my-new-tool
```

Add `button only` to give a site the hub button and leave everything else about it alone, as was done for the Kill Team tool:

```
/toolbox-integrate E:\path\to\my-new-tool button only
```

Claude makes the changes in the project and in the hub, and nowhere else: the other tools fetch the list of tools from the hub, so they pick up the new one by themselves. It tries everything on localhost, and asks before anything goes live.
