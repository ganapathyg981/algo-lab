# Algo Lab: guide for coding agents

Algo Lab is a learning app for people preparing for interviews at companies like Google: 330+ problems,
each with a Java solution, a step-by-step visualiser, three hints and a pattern card, grouped into topics
and subtopics. Plain HTML, CSS and JavaScript, no framework and no build step to run it.
Live at https://algo-lab-rho.vercel.app. Every push to `main` deploys.

## Read first

- `AUTHORING.md`: how to add or change a problem. It covers the problem file and every other file a
  problem touches. Follow its checklist exactly.
- `README.md`: how to run and deploy, and what each file holds.

## Rules that always apply

- Every problem shows Java and Python, both complete and correct. The steps are written against the Java
  (`code.lines`); the Python lives in `python/<id>.py`, tied to the Java line by line, and `python.js` is
  generated from it. Compile the Java with `javac`, and run `node build-python.js --run` for the Python.
- The whole page follows the chosen language: explanations, chips, labels, idea, hints and templates must
  read correctly in both (`L(java, python)` inside `build`, `both(java, python)` elsewhere; see `AUTHORING.md`,
  "Two languages, one run"). `node check.js` fails on Java wording in Python mode and the reverse.
- Write for a beginner: short sentences, plain words, explain a term the first time it appears.
- A problem's topic follows the solution the app teaches, not where a problem list happens to put it.
  A problem in "Binary Search" must be solved with binary search here.
- Never edit `engine.js` or `learn.js` to make one problem work. Use the views that exist.
- One job per screen, large type, detail behind tabs or accordions. Colours and fonts come from the
  tokens in the `:root` block of `index.html`; do not add new ones.
- Everything must stay on free plans (Vercel Hobby, Upstash free).

## Check before you say it is done

```bash
node build-python.js --run         # check and run every python/<id>.py, then write python.js
node check.js                      # every problem, plus hints, patterns, topics, Python and script tags
node check.js problems/your-id.js  # one problem only (step contract only)
./shot.sh your-id /tmp/out.png 1150   # screenshot with the solution open; look at it
```

`node check.js` must end with `all good`. A `note` line is advice, a `FAIL` line must be fixed.

## Working with several agents

When problems are built in parallel, each agent creates only its own `problems/<id>.js` and hands back
its hints, pattern card, difficulty and subtopic as text. One coordinator then edits the shared files
(`index.html`, `meta.js`, `topics.js`, `hints.js`, `patterns.js`, `python.js`), so two agents never write the same file.

## Git and deploy

- Remote: `github.com/ganapathyg981/algo-lab` (personal account). Commit on `main`; a push deploys.
- If `gh` has more than one account, switch to `ganapathyg981` to push, then switch back.
- Do not commit `dist/` or scratch files (`t.html`, screenshots).
- The backend is `api/sync.js` only (accounts, sessions, one progress record per person in Upstash
  Redis). Test it against a fake store before pushing; never put real passwords or tokens in the repo.
