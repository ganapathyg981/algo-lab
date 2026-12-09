# Algo Lab

A static site for learning data structures and algorithms one pattern at a time. 330 interview problems
(the NeetCode 250 plus 80 more), each with a Java and a Python solution that play step by step beside the data it changes.

- **Learning path:** 19 topics in four stages, each split into subtopics in study order.
- **Topic pages:** how to spot the pattern, which sub-pattern a problem is, Java code templates, common mistakes.
- **Problem pages:** the goal first, three hints one at a time, then the idea and a step-through of the code.
- **Accounts and progress:** create an account with a username and a password. Progress and settings are
  kept in the browser and in the cloud, so they follow you across devices. Passwords are stored only as
  salted scrypt hashes; there is no password reset. On a host without the sync function the app falls
  back to name-only profiles kept in the browser.

## Run it

Open `index.html` in a browser. Nothing to install.

## Deploy with cloud sync (Vercel, free)

1. Import this repo in Vercel. Framework preset: Other. No build command, no output directory.
2. In the project, open Storage, add **Upstash for Redis** (free plan) and connect it to the project. That
   adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` (or the `UPSTASH_REDIS_REST_*` pair) as environment variables.
3. Redeploy. The footer of the site then reads "saved to the cloud".

Without step 2 the site still works and keeps progress in the browser only.

## Files

| File | What it holds |
| --- | --- |
| `index.html` | Page shell, design tokens and all CSS |
| `engine.js` | Step recorder, the views (array, grid, tree, graph, table) and the player |
| `learn.js` | Sign-in, progress, home, topic pages, hints panel |
| `problems/*.js` | One file per problem (see `AUTHORING.md` for the contract) |
| `meta.js` | Difficulty per problem |
| `topics.js` | Topic guides and subtopics |
| `hints.js` | Three hints per problem |
| `patterns.js` | Pattern card per problem: main technique, related ones, how to spot it |
| `python/*.py` | The Python solution of each problem, runnable, with its tests below the shown code |
| `python.js` | Generated from `python/*.py` by `node build-python.js`; what the page loads |
| `api/sync.js` | The whole backend: one function, one record per username in Upstash Redis |

Coding agents: start with `CLAUDE.md`.

## Check and build

```bash
node build-python.js --run   # checks and runs every Python solution, then writes python.js
node check.js   # builds every preset of every problem, then checks hints, patterns, topics and script tags
node build.js   # writes dist/ with all problems bundled into one file
```
