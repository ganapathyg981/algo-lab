# Adding a problem to Algo Lab

One problem = one file in `problems/`, plus one entry in each of five shared files and a Python solution (see "The other files a problem touches" at the end).
Copy `problems/binary-search.js` (the reference) and change it. Never edit `engine.js` for one problem.

## Shape of a problem file

```js
(function () {
  const { recorder, esc } = AlgoLab;
  function build(values) { /* run the algorithm once, record steps */ return r.finish(); }
  AlgoLab.register({
    id: 'two-sum-sorted',            // lowercase, hyphens; also the #hash
    category: 'Two Pointers',        // one of AlgoLab.CATEGORIES in engine.js, exact spelling
    title: 'Two Sum II',
    subtitle: 'Short phrase, shown beside the title and on the catalog card',
    goal: 'One plain sentence a beginner understands: what must be found or decided. No jargon.',
    complexity: 'O(n) time · O(1) space',
    idea: 'HTML. 2-3 sentences: the problem, why brute force is slow, the trick.',
    insight: `HTML shown in monospace, pre-formatted: the invariant or rule, 2-4 lines. <span class="k">muted</span> for side notes. Escape < and >.`,
    code: { lang: 'Java', lines: [ /* one string per line, 4-space indents, a complete method */ ] },
    inputs: [ /* see Inputs */ ],
    presets: [ { label: 'short label', values: { /* input id -> value, plus any extra keys */ } } ],
    legend: [ { tone: 'cur', label: 'what this colour means here' }, { label: 'plain text note' } ],
    answerHint: 'optional text shown in the answer strip before any step sets an answer',
    openAt: 4,                       // step shown on first load: pick a mid-run step that looks alive
    build,                           // DO NOT FORGET this line
  });
})();
```

## Recording steps

```js
const r = recorder(['Phase one', 'Phase two']);   // 1 to 3 phase names
r.step({
  phase: 0,          // optional; carries over from the previous step
  lines: [3, 4],     // 1-based line numbers of code.lines running now. Never blank lines.
  html: '<p>Why this step happens, in plain words.</p><div class="calc">sum = 2 + 7 = <b>9</b></div>',
  views: [ ... ],    // what to draw (below). Deep-copied for you, so you may keep mutating your state.
  answer: { label: 'Best so far', text: 9 },   // optional. Or { label, slots: ['a', null, 'c'] }
  routine: true,     // optional: this step repeats a move already shown in full (see Pacing)
  recap: 'swapped 23 and 58',   // required with routine: what this step did, one clause, shown in the skip note
  done: true,        // on the final step only (required on the last step)
});
return r.finish();
```

Guidelines for steps:
- One step per meaningful action (a comparison, a pointer move, a push or pop). 15 to 120 steps for the default input; never more than 220.
- The first two steps are orientation, using the real input values (see Pacing for lengths):
  step 0 states the goal for this input ("Find two numbers in this list that add up to 19.") and the plan in one sentence;
  step 1 says what each part of the picture shows, naming every view, pointer and variable the learner will see.
  Define any term a beginner would not know the first time it appears (stack, queue, pointer, prefix...).
  Highlight only the setup lines. Do not start the algorithm in these steps.
- Last step: the result, `done: true`, with `answer: { label, text }` or `{ label, slots }`. The page prints it in the
  "This run" line as `input → label: value`, so the label must read well there ("Found at index", "Valid", "LCS").
- `html` uses real values from the run, not variable names alone. Wrap user-supplied text with `esc()`.
  Classes available: `.calc` (monospace line), `.eq` (green, success), `.rd` (amber), `.no` (magenta, failure). `<code>` for identifiers.
- Write for a learner: short sentences, say *why* the move is safe or correct. No em-dash asides.
- Build views with one helper function called from every step, so the layout never jumps between steps.
  Keep the same views in the same order in every step.

## Pacing

A learner should reach the end of the default input in about 20 to 40 clicks. The page has a "Skip repeated steps"
switch (on by default) that hides every step marked `routine: true` and tells the learner how many were skipped.

- Mark a step `routine: true` when the same kind of move (same code lines, same reasoning) has already been shown in
  full at least twice in this run and nothing new happens on it.
- Never routine: step 0 and the last step; the first two times each kind of move happens; the first time a branch is
  taken; any step that changes the best answer so far or decides the result; the first step of a phase; the first
  step after an input-specific surprise (a tie, an empty structure, a failure).
- Every routine step carries `recap`: one clause, no full stop, saying what it did to the picture with real values
  ("swapped 23 and 58", "6 popped 3 and 5 from the back", "dist[C] improved from ∞ to 5 via B"). The skip note lists
  the recaps of the hidden steps, so the learner knows why the picture moved. Steps that change nothing the learner
  will look at again may share one generic recap ("a letter that differs: copied the larger neighbour"); equal
  recaps are counted ("× 12") instead of repeated.
- Never hide: the first time something new is seen, even if its code lines were shown before (a match that builds on
  an earlier match, a new branch under existing trie nodes, the first swap inside a partition, a tie). Never hide
  every step of one unit of work (a partition, a word, a row, a node's turn): its first picture-changing step stays.
  Never hide a placement or removal that a later visible step refers to.
- The step shown after a skipped stretch must still make sense on its own: say what it is working on with real
  values, not "as before", and its text must agree with the picture the recaps lead to.
- Keep at most 45 non-routine steps per preset (check.js enforces it).
- Do not record a step where nothing visible changes and nothing is decided. Fold it into its neighbour
  ("6 has no children, so nothing joins the queue").
- Opening: step 0 is the goal for this input plus the plan (at most 3 sentences). Step 1 is "reading the picture":
  what each view, pointer and chip shows (at most 4 sentences), with the same setup lines highlighted. Neither
  starts the algorithm.

## Views

Tones. Each colour means ONE thing on every problem. Never bend a tone to a different meaning; if nothing fits, leave the element unmarked and say it in words.

| tone | colour | means | typical use |
|---|---|---|---|
| `cur` | blue | the code is working on this right now | element under the loop variable, node being visited, cell being written |
| `read` | amber | being compared or looked at to make a decision | the other side of a comparison, a neighbour being checked, the queen that attacks |
| `match` | green | accepted: correct, safe, or part of the answer | found target, valid node, placed queen, final position |
| `bad` | red | rejected: breaks the rule, causes failure | mismatched bracket, attacked cell, node outside its range |
| `path` | purple | kept aside or remembered for later | pivot, candidates waiting in a deque or heap, the route traced back at the end |
| `done` | grey | finished, will not change again | visited node, settled distance, processed element |
| `dim` | faded | ruled out, no longer in play | discarded half, elements outside the window |

- `window` (the shaded band on an array) always means "the part of the array the algorithm is considering right now".
- The same element gets the same tone in every view of a step (a node amber in the tree is amber in the queue).
- The legend lists every tone the problem uses, in the order above, with a label that starts from the meaning above
  ("comparing: the two numbers being added"). Do not list tones the problem never shows.
- Failure text uses the `.no` class (red); success text uses `.eq` (green).

```js
// Array family. kind: 'array' (default) | 'bars' (numeric heights) | 'stack' (vertical, top marked)
//                    | 'queue' (front/back marked) | 'linked' (arrows between nodes, trailing null)
{ type: 'array', label: 'nums', kind: 'array', items: [2, 7, 11],
  marks: { 0: 'cur', 2: 'read' },          // index -> tone
  pointers: { i: 0, j: 2 },                // name -> index, drawn under the cell. null = not shown.
                                           // index == items.length points at a ghost cell past the end.
  window: [0, 2],                          // inclusive index range drawn as a shaded band
  showIndex: true, emptyText: '(empty)' }
// linked extras: arrows: ['right'|'left'|'none', ...] for the gap after each node (default right),
//   leadNull: true draws "null ←" before node 0 (pointer index -1 targets it), noTailNull: true hides the end null.

// Plain 2-D grid (boards, matrices)
{ type: 'grid', label: 'board', cells: [['Q', ''], ['', 'Q']], marks: { '0,0': 'match' },
  rowLabels: ['0', '1'], colLabels: ['0', '1'] }

// Tree. Binary nodes use left/right; n-ary nodes (tries) use children: [ids]. Layout is automatic.
{ type: 'tree', label: 'tree', root: 1,
  nodes: [{ id: 1, label: '8', left: 2, right: 3 }, { id: 2, label: '3' }, { id: 3, label: '10' }],
  marks: { 2: 'cur' }, edgeMarks: { '1>2': 'path' },   // edge key is "parentId>childId"
  notes: { 2: '(-∞, 8)' },                               // small text under a node
  wide: true }                                           // set when notes are long, so spacing never changes mid-run

// Graph. You choose positions: x and y are 0..100 inside the drawing box.
{ type: 'graph', label: 'graph', height: 300,
  nodes: [{ id: 'A', x: 0, y: 50 }, { id: 'B', x: 50, y: 0 }],
  edges: [{ a: 'A', b: 'B', w: 4, directed: false }],
  marks: { A: 'done' }, edgeMarks: { 'A-B': 'cur' },   // edge key is "a-b"
  notes: { A: '0', B: '∞' } }                           // small text above a node

// Named scalars
{ type: 'vars', items: { sum: 9, best: 12 }, hot: ['sum'] }   // hot = outlined this step
```

## Inputs

```js
{ id: 's', label: 'String (up to 12)', type: 'text', max: 12, min: 1, value: 'abcabcbb' }   // -> string, whitespace removed
{ id: 'nums', label: 'nums (up to 10)', type: 'ints', max: 10, min: 1, lo: -99, hi: 99, value: [2, 7, 11] }  // -> number[]
{ id: 'k', label: 'k', type: 'int', lo: 1, hi: 9, value: 3 }                                // -> number
{ id: 'words', label: 'Words', type: 'words', max: 6, maxLen: 6, value: ['app', 'apple'] }  // -> lowercase string[]
```

The engine validates type, count and range, and shows the error. `build()` must still cope with any valid
input (for example `k` larger than the array: throw `new Error('k must be at most the array length.')`
and the page shows that message). Preset `values` may carry extra keys that are not inputs (a fixed tree or
graph); they are passed to `build()` as given. A problem with presets and no inputs is fine.
The first preset is what loads first. Give 3 or 4 presets that show different behaviour (typical, edge case, failure case).

## The other files a problem touches

A problem is not finished until all six are done. `node check.js` (with no arguments) fails if one is missing.

| File | What to add |
| --- | --- |
| `index.html` | `<script src="problems/your-id.js"></script>` after the last problem tag, before `topics.js` (order does not matter) |
| `meta.js` | `"your-id":{"d":"E"}` with `d` = LeetCode's difficulty (`E`, `M` or `H`); add `"nc":1` only if it is in NeetCode 250 |
| `topics.js` | the id inside exactly one subtopic (`groups[].ids`) of the topic named in `category` |
| `hints.js` | `"your-id":[hint 1, hint 2, hint 3]` |
| `patterns.js` | `"your-id":{"pattern":"...","also":[...],"spot":"..."}` |
| `python/your-id.py` | the Python solution (see "The Python solution"), then `node build-python.js --run` to regenerate `python.js` |

`hints.js` is one long line of JSON and `topics.js` / `patterns.js` are JSON after an assignment: edit them
with a small script (parse, change, write back) instead of by hand, so the JSON stays valid.

### Choosing the topic and subtopic

- `category` is the topic whose technique the taught solution uses. If the solution is a monotonic deque,
  the problem goes in Sliding Window even if a list files it under Binary Search.
- Put the id in the subtopic whose sub-pattern it uses, placed so each problem is a small step from the one
  before it (easiest first).
- If no subtopic fits, add one: a name of 2 to 5 plain words that names a sub-pattern ("Prefix sums with a
  hash map"), never a bucket ("Harder problems", "Mixed"), plus a one-sentence `note`.
- A new subtopic also needs a row in that topic's `guide.choose` (`{ "if": the clue, "then": the subtopic
  name }`), so the "Spot the pattern" tab leads to it.

A topic's code templates (`guide.templates` in `topics.js`) carry the same code twice, as `java` and as `python`
(arrays of lines). Change one and the other must follow; `node check.js` fails if either is missing.

### Hints

Three per problem, each at most 40 words, each adding something new:

1. **A nudge.** A question or observation that points at the key property. It must not name the technique
   or the data structure.
2. **The tool.** Names the technique or data structure and what it holds.
3. **The key step.** The invariant or the exact move, without being the full code.

All three must match the solution the problem file teaches (same approach, same table shape).

### Pattern card

- `pattern`: the main technique. Reuse a name already in `patterns.js` whenever one fits, so the same
  technique has the same name everywhere. Names in use:
  1-D DP on a line; Backtracking combinations; Backtracking on a board; Backtracking permutations; Backtracking subsets; Backtracking with pruning; Bellman-Ford; Binary search on a rotated or mountain array; Binary search on a sorted array; Binary search on the answer; Binary search tree property; Bit by bit counting; Bit tricks; Bitmask as a set; Boyer-Moore voting; Coordinate compression; Cycle detection; DP over two strings; DP with extra state; Design / data structure; Dijkstra; Divide and conquer; Dummy head merging; Dynamic node creation; Eulerian path; Farthest reach greedy; Fenwick tree; Fixed-size window; Frequency counting; Game DP; Geometry with hashing; Graph DFS/BFS; Greedy choice; Grid DFS/BFS flood fill; Grid DP; Growing and shrinking window; Hash map + linked list design; Hash map lookup; Hash set membership; Heap greedy; Heap top-k; In-place partitioning; Interval DP; Interval sorting and merging; K-way merge; Kadane running best; Knapsack DP; Lazy propagation; Linked list pointer rewiring; Linked list reversal; Math and number theory; Matrix index manipulation; Memoised DFS; Merge sort counting; Minimum spanning tree; Monotonic deque; Monotonic stack; Multi-source BFS; Palindrome expansion; Prefix sums; Prefix sums + hash map; Queue simulation; Quickselect; Reader and writer pointers; Segment tree; Shortest path BFS; Simulation; Slow and fast pointers; Sorted matrix staircase; Sorted set / ordered map; Sorting first; Stack matching; Stack-based design; Sweep line; Topological sort; Tree BFS by level; Tree DFS (answer passed up); Tree DFS (top-down); Tree construction; Trie; Two heaps; Two pointers inward; Union-find; XOR cancelling
- `also`: zero to two more names, for the other techniques the solution leans on.
- `spot`: one sentence, at most 30 words: the clue in the problem statement that tells you to reach for
  this pattern. It is shown only after the solution is open.

## The Python solution

Learners can switch the code panel between Java and Python. Steps name Java lines only; each Python line
says which Java line it stands for, and lights up with it.

```python
def two_sum(nums: list[int], target: int) -> list[int]:  #@1
    seen = {}  #@2
    for i, x in enumerate(nums):  #@3
        need = target - x  #@4
        if need in seen:  #@5
            return [seen[need], i]  #@6
        seen[x] = i  #@8
    return []  #@10

# ---- tests (not shown in the app) ----
assert two_sum([2, 11, 7, 15], 9) == [0, 2]
```

- Everything above the `# ---- tests` line is shown. Below it go plain `assert` tests; the file must run with `python3`.
- `#@N` or `#@N,M` ends a shown line: the 1-based Java line(s) it stands for. Two spaces before it, nothing after. It is never shown.
- Same algorithm, same structure and names as the Java, so a learner can switch language in the middle of a run.
- Every step must light up at least one Python line. If a step highlights only a Java line Python would not
  need (`int n = nums.length;`), keep the equivalent Python line.
- `node build-python.js --check your-id --run` checks one file and writes nothing. Without arguments it checks
  all of them and writes `python.js`. Change the Java line numbers and the markers must follow.

## Two languages, one run

The learner picks Java or Python once (header, code panel or a template card) and the whole page follows:
code, explanations, chips, picture labels, idea, hints. Everything a problem shows must read correctly in
both. `node check.js` builds every preset in both languages and fails on wording from the wrong one.

- `build(values, L)`: `L(javaValue, pythonValue)` returns the one for this run; `L.py` is true for Python.
  Use it wherever the two differ: `html`, `recap`, view labels, chip names and values, pointer names, answers.
  ```js
  html: `<p>Look ${need} up: ${L('<code>containsKey</code>', '<code>in</code>')} asks "is this key stored?"</p>`
      + `<div class="calc">${L(`seen.put(${x}, ${i})`, `seen[${x}] = ${i}`)}</div>`,
  views: [{ type: 'vars', items: { [L('sum', 'total')]: sum, [L('q.size()', 'len(q)')]: q.length } }],
  ```
- Fields outside `build` take `both(javaText, pythonText)` (from `const { recorder, both } = AlgoLab`):
  `subtitle`, `goal`, `complexity`, `idea`, `insight`, `answerHint`, legend / input / preset labels. A plain
  string means "the same in both". For a long text with one differing phrase, write a small function of
  that phrase and call it twice (see `problems/two-sum.js`).
- Both languages record THE SAME steps: same count, same `lines` (always Java line numbers; the `#@`
  markers carry them to Python), same phase, routine and done flags, same kinds of views in the same order.
  Only wording and drawn values may differ, so a learner can switch language at any step.
  The one exception: when a library really does more work in one language (Python's `heapq.heappop`
  moves the gap down to a leaf and then sifts back up; Java's `PriorityQueue` stops early), record the
  extra steps with `own: true`. Steps marked `own` exist in that language only; all the other steps must
  still pair up one to one, and a language switch lands on the matching shared step. Never use `own`, or
  filler steps, to hide a difference that is not real.
- Python wording uses the names in `python/<id>.py`, exactly: its function, variable and method names
  (`two_sum`, `total`, `nxt`), `None` / `True` / `False`, `and` / `or` / `not`, `len(x)`, `x[i]`,
  `x in seen`, `seen[k] = v`, `stack.append(x)` / `stack.pop()`, `queue.popleft()`,
  `heapq.heappush(heap, x)`, `max(a, b)`, `float("inf")`, `i += 1`. No semicolons, no `new`, no types.
- Name the structure the language really uses: Java `HashMap` / "the map" is a `dict` / "the dictionary" in
  Python, `HashSet` a `set`, `ArrayDeque` a `deque` (or a list used as a stack), `PriorityQueue` a `heapq`
  heap (a list), `StringBuilder` a list of pieces joined at the end, an array a list, a `TreeMap` whatever
  the Python file uses. Generic words (hash map, stack, queue, heap, array, pointer) are fine as ideas.
- The picture shows what the code in use holds. If the Python stores something different (negated numbers
  in a max-heap, `(count, letter)` tuples, a dict of children instead of 26 slots, a sorted list instead of
  a tree map), draw that in Python mode, with the same views in the same order.
- If a fact differs (the time cost, an overflow remark that does not apply to Python's unbounded ints, a
  "returns -1 as an int" detail), say what is true for each language.

## Check your work

```bash
node check.js problems/your-file.js      # builds every preset, renders every view, checks the contract
./shot.sh your-id /path/out.png 1150     # headless screenshot at the openAt step, solution open, no sign-in
node check.js                            # everything: all problems plus hints, patterns, topics, script tags
```

Then compile the Java you show (`javac`) and, where you can, compare it with a brute-force solution on
random inputs. Look at the screenshot: every view must be readable without scrolling sideways.
