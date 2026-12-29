# Dhaba effort router

This plugin chooses a reasoning level for the **Command Code** models when a new top-level chat starts. It is meant for the one-job-per-chat workflow: the first message describes the job, so it sets the level for the whole chat.

## What it chooses

| Effort | When |
|---|---|
| **Low** | A short request that only asks for a typo, rename, wording, spelling, punctuation, or proofreading change. |
| **Max** | Planning, review, architecture, refactoring, save changes, debugging, intermittent faults, performance, balance, pacing, economy, broad multi-screen work, or a prompt over 600 characters. |
| **High** | Everything else. This is the normal level. |

## Rules

- The automatic choice runs only on the **first direct request** of a new session.
- If you pick an effort by hand before sending that first message, the plugin keeps your choice.
- Later messages keep the chosen level. The plugin does not keep changing it.
- Saying **“use max effort”**, **“use low effort”**, **“effort: high”**, or **“run with high reasoning”** always sets that level, even later in the chat.
- Subagents and nested helper chats are left alone.
- Only the Command Code models listed in `index.js` are handled. Other model routes keep their own settings.

## Turning it off

Open **Plugins**, find **Dhaba effort router**, and turn it off. You can still choose the effort by hand in the model picker.
