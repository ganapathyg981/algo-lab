# Algo Lab

A static site for learning data structures and algorithms one pattern at a time. 330 interview problems
(the NeetCode 250 plus 80 more), each with a Java solution that plays step by step beside the data it changes.

- **Learning path:** 19 topics in four stages, each split into subtopics in study order.
- **Topic pages:** how to spot the pattern, which sub-pattern a problem is, Java code templates, common mistakes.
- **Problem pages:** the goal first, three hints one at a time, then the idea and a step-through of the code.
- **Progress:** sign in with any username (the password is `pass@` plus the username). Progress is kept in the
  browser's localStorage. There is no backend and no real security; it is meant for a group of friends.

## Run it

Open `index.html` in a browser. Nothing to install.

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

## Check and build

```bash
node check.js   # builds every preset of every problem and checks the step contract
node build.js   # writes dist/ with all problems bundled into one file
```
