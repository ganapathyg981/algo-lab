/* Topic guides: a plain blurb, an analogy, cues for spotting the pattern, the subtopics (groups) with their
 * problems in study order, and the study guide (which sub-pattern, code templates, mistakes, tips). Read by learn.js. */
AlgoLab.TOPICS = {
 "1-D DP": {
  "blurb": "Solve a problem by solving its smaller versions first and saving each answer in a list, so nothing is worked out twice.",
  "analogy": "Like climbing a ladder where each rung's answer is written on it, so you only read the rungs just below.",
  "signals": [
   "Asks for a count of ways, a best value, or yes/no, not the actual list of choices",
   "The answer for position i depends on a few earlier positions",
   "At each item you choose: take it or skip it",
   "A plain recursion would repeat the same sub-question many times"
  ],
  "avoid": [
   "One local best choice is always safe: a greedy pass is simpler",
   "You must list every solution: use backtracking instead"
  ],
  "groups": [
   {
    "name": "Fixed steps back",
    "note": "Each answer is built from the two or three answers right next to it.",
    "ids": [
     "climbing-stairs",
     "tribonacci",
     "min-cost-climbing-stairs",
     "decode-ways",
     "stone-game-iii"
    ]
   },
   {
    "name": "Take or skip",
    "note": "At each item you either skip it or take it, and taking it rules out its neighbour.",
    "ids": [
     "house-robber",
     "house-robber-ii"
    ]
   },
   {
    "name": "Several states per step",
    "note": "One number per position is not enough, so two running values are kept and both are updated at every item.",
    "ids": [
     "maximum-product-subarray",
     "best-time-to-buy-and-sell-stock-with-transaction-fee"
    ]
   },
   {
    "name": "Build up a total",
    "note": "Fill a list indexed by amount, where each amount is reached from a smaller amount plus one piece.",
    "ids": [
     "coin-change",
     "perfect-squares",
     "combination-sum-iv",
     "integer-break",
     "partition-equal-subset-sum"
    ]
   },
   {
    "name": "Look back at all",
    "note": "The answer ending at i comes from checking every earlier position, not just the nearest ones.",
    "ids": [
     "longest-increasing-subsequence",
     "word-break",
     "extra-characters-in-a-string"
    ]
   },
   {
    "name": "Palindromes from the middle",
    "note": "Pick every possible centre and widen outwards while both ends match.",
    "ids": [
     "palindromic-substrings",
     "longest-palindromic-substring"
    ]
   }
  ],
  "guide": {
   "choose": [
    {
     "if": "Each step can only come from the last two or three positions, like stairs or decoding",
     "then": "Fixed steps back"
    },
    {
     "if": "At each item you take it or skip it, and taking it rules out its neighbour",
     "then": "Take or skip"
    },
    {
     "if": "One best-so-far value is not enough: you need two per position, such as largest and smallest product, or holding a share and not holding",
     "then": "Several states per step"
    },
    {
     "if": "Reach a target amount using pieces such as coins, squares or a subset of numbers",
     "then": "Build up a total"
    },
    {
     "if": "Best result ending at i could continue from any earlier index or any dictionary word, not only the nearest",
     "then": "Look back at all"
    },
    {
     "if": "Count or find the longest substring that reads the same in both directions",
     "then": "Palindromes from the middle"
    }
   ],
   "templates": [
    {
     "name": "Fill a list forward",
     "use": "The answer for position i needs only a fixed few answers just before it.",
     "java": [
      "int solve(int[] a) {",
      "    int n = a.length;",
      "    int[] dp = new int[n + 1];",
      "    dp[0] = 1; // base case: the empty input",
      "    for (int i = 1; i <= n; i++) {",
      "        // problem rule: combine the answers just before i",
      "        dp[i] = dp[i - 1];",
      "        if (i >= 2) {",
      "            dp[i] += dp[i - 2];",
      "        }",
      "    }",
      "    return dp[n];",
      "}"
     ],
     "cost": "O(n) time, O(n) space, or O(1) with two variables",
     "python": [
      "def solve(a: list[int]) -> int:",
      "    n = len(a)",
      "    dp = [0] * (n + 1)",
      "    dp[0] = 1  # base case: the empty input",
      "    for i in range(1, n + 1):",
      "        # problem rule: combine the answers just before i",
      "        dp[i] = dp[i - 1]",
      "        if i >= 2:",
      "            dp[i] += dp[i - 2]",
      "    return dp[n]"
     ]
    },
    {
     "name": "Two running states",
     "use": "Each item is taken or skipped and only the result for the previous item matters.",
     "java": [
      "int solve(int[] a) {",
      "    int take = 0; // best when the last item was taken",
      "    int skip = 0; // best when the last item was skipped",
      "    for (int x : a) {",
      "        // problem rule: build each new state from old",
      "        int newTake = skip + x;",
      "        int newSkip = Math.max(skip, take);",
      "        take = newTake;",
      "        skip = newSkip;",
      "    }",
      "    return Math.max(take, skip);",
      "}"
     ],
     "cost": "O(n) time, O(1) space",
     "python": [
      "def solve(a: list[int]) -> int:",
      "    take = 0  # best when the last item was taken",
      "    skip = 0  # best when the last item was skipped",
      "    for x in a:",
      "        # problem rule: build each new state from old",
      "        new_take = skip + x",
      "        new_skip = max(skip, take)",
      "        take = new_take",
      "        skip = new_skip",
      "    return max(take, skip)"
     ]
    },
    {
     "name": "List indexed by amount",
     "use": "A target total is built from pieces, and you want the fewest pieces or the number of ways.",
     "java": [
      "int solve(int[] pieces, int target) {",
      "    int inf = target + 1; // stands for \"cannot be made\"",
      "    int[] dp = new int[target + 1];",
      "    java.util.Arrays.fill(dp, inf);",
      "    dp[0] = 0; // zero pieces make a total of 0",
      "    for (int t = 1; t <= target; t++) {",
      "        for (int p : pieces) {",
      "            if (p > t) {",
      "                continue;",
      "            }",
      "            // to count ways: start at 0 and add dp[t - p]",
      "            dp[t] = Math.min(dp[t], dp[t - p] + 1);",
      "        }",
      "    }",
      "    return dp[target] >= inf ? -1 : dp[target];",
      "}"
     ],
     "cost": "O(target * pieces) time, O(target) space",
     "python": [
      "def solve(pieces: list[int], target: int) -> int:",
      "    inf = target + 1  # stands for \"cannot be made\"",
      "    dp = [inf] * (target + 1)",
      "    dp[0] = 0  # zero pieces make a total of 0",
      "    for t in range(1, target + 1):",
      "        for p in pieces:",
      "            if p > t:",
      "                continue",
      "            # to count ways: start at 0 and add dp[t - p]",
      "            dp[t] = min(dp[t], dp[t - p] + 1)",
      "    return -1 if dp[target] >= inf else dp[target]"
     ]
    }
   ],
   "mistakes": [
    {
     "slip": "Not saying in words what dp[i] means before writing the loop",
     "fix": "State it first, for example: dp[i] is the best answer using the first i items. The rule then follows."
    },
    {
     "slip": "Wrong or missing base case, such as dp[0] left at 0 when counting ways",
     "fix": "Set dp[0] by hand. For counting ways it is usually 1, because doing nothing is one way."
    },
    {
     "slip": "Overwriting a running state and then reading the new value in the same step",
     "fix": "Compute every new state into temporary variables, then assign them all together."
    },
    {
     "slip": {
      "Java": "Using Integer.MAX_VALUE as 'impossible' and then adding 1 to it",
      "Python": "Using float('inf') as 'impossible' and then returning it as if it were a real answer"
     },
     "fix": {
      "Java": "Use a safe large value such as target + 1, or check the cell is reachable before adding.",
      "Python": "Check the final cell is not still float('inf') and return -1 (or what the problem asks) in that case. A safe large value such as target + 1 also works."
     }
    },
    {
     "slip": "Each number may be used once, but the amount loop runs upwards and reuses it",
     "fix": "Put the items in the outer loop and run the amount loop from high to low."
    }
   ],
   "tips": [
    "Start by describing the plain recursion aloud, then point out the repeated work and save the answers.",
    "Give the O(n) list version first, then offer to shrink it to a few variables if only recent answers are read.",
    "Trace a tiny input such as n = 3 by hand to check the base cases before you run anything."
   ],
   "related": [
    {
     "topic": "2-D DP",
     "why": "The same idea when a sub-problem needs two numbers to describe it."
    },
    {
     "topic": "Backtracking",
     "why": "Use it when every solution must be listed, not just counted or scored."
    },
    {
     "topic": "Greedy",
     "why": "If one local best choice is always safe, a single pass replaces the list."
    }
   ]
  }
 },
 "2-D DP": {
  "blurb": "Dynamic programming where a sub-problem needs two numbers to describe it, so the saved answers form a table of rows and columns.",
  "analogy": "Like filling a spreadsheet where every cell is computed from the cells above it and to its left.",
  "signals": [
   "Two strings or two sequences are compared or combined",
   "Moves on a grid, with a count of routes or a cheapest route asked",
   "A choice of items under a budget or target sum",
   "The answer for a stretch depends on the shorter stretches inside it",
   "A position plus one more fact, such as trades left, defines the state"
  ],
  "avoid": [
   "One index already describes the sub-problem: a 1-D list is enough",
   "The grid needs a shortest route with moves in all four directions: use BFS"
  ],
  "groups": [
   {
    "name": "Grid paths",
    "note": "A cell's answer comes from the neighbouring cells you could have arrived from.",
    "ids": [
     "unique-paths",
     "unique-paths-ii",
     "minimum-path-sum",
     "triangle",
     "longest-increasing-path"
    ]
   },
   {
    "name": "Pick items for a sum",
    "note": "Go through the items one at a time and track which totals can be reached, or in how many ways.",
    "ids": [
     "coin-change-ii",
     "target-sum",
     "last-stone-weight-ii",
     "ones-and-zeroes"
    ]
   },
   {
    "name": "Two string tables",
    "note": "Cell (i, j) answers the question for the first i letters of one string and the first j of the other.",
    "ids": [
     "lcs",
     "edit-distance",
     "interleaving-string",
     "distinct-subsequences",
     "regular-expression-matching"
    ]
   },
   {
    "name": "Position plus extra state",
    "note": "Besides the position, track one more fact, such as holding a share, how many trades are used, or the current move limit in a game.",
    "ids": [
     "stock-cooldown",
     "best-time-to-buy-and-sell-stock-iii",
     "best-time-to-buy-and-sell-stock-iv",
     "stone-game-ii"
    ]
   },
   {
    "name": "Interval DP",
    "note": "Solve every stretch from i to j, shortest first, using its two ends or a cut point inside it.",
    "ids": [
     "longest-palindromic-subsequence",
     "stone-game",
     "minimum-cost-tree-from-leaf-values",
     "burst-balloons"
    ]
   }
  ],
  "guide": {
   "choose": [
    {
     "if": "Move through a grid or triangle and count routes or find the cheapest route",
     "then": "Grid paths"
    },
    {
     "if": "Longest path in a grid in four directions that only steps onto larger values: search from each cell and save its answer",
     "then": "Grid paths"
    },
    {
     "if": "Choose numbers or coins to hit a target sum, or split them into two close halves",
     "then": "Pick items for a sum"
    },
    {
     "if": "Two strings are compared, matched, merged or one is turned into the other",
     "then": "Two string tables"
    },
    {
     "if": "The index alone is not enough: you also need holding or not, trades left, or the current move limit in a game",
     "then": "Position plus extra state"
    },
    {
     "if": "The answer for a stretch i to j depends on shorter stretches or a split point inside",
     "then": "Interval DP"
    }
   ],
   "templates": [
    {
     "name": "Two string table",
     "use": "Cell (i, j) holds the answer for the first i letters of s and the first j letters of t.",
     "java": [
      "int solve(String s, String t) {",
      "    int m = s.length();",
      "    int n = t.length();",
      "    int[][] dp = new int[m + 1][n + 1];",
      "    // row 0 and column 0 are the empty string cases",
      "    for (int i = 1; i <= m; i++) {",
      "        for (int j = 1; j <= n; j++) {",
      "            if (s.charAt(i - 1) == t.charAt(j - 1)) {",
      "                dp[i][j] = dp[i - 1][j - 1] + 1;",
      "            } else {",
      "                // problem rule for letters that differ",
      "                int up = dp[i - 1][j];",
      "                int left = dp[i][j - 1];",
      "                dp[i][j] = Math.max(up, left);",
      "            }",
      "        }",
      "    }",
      "    return dp[m][n];",
      "}"
     ],
     "cost": "O(m * n) time, O(m * n) space",
     "python": [
      "def solve(s: str, t: str) -> int:",
      "    m = len(s)",
      "    n = len(t)",
      "    dp = [[0] * (n + 1) for _ in range(m + 1)]",
      "    # row 0 and column 0 are the empty string cases",
      "    for i in range(1, m + 1):",
      "        for j in range(1, n + 1):",
      "            if s[i - 1] == t[j - 1]:",
      "                dp[i][j] = dp[i - 1][j - 1] + 1",
      "            else:",
      "                # problem rule for letters that differ",
      "                up = dp[i - 1][j]",
      "                left = dp[i][j - 1]",
      "                dp[i][j] = max(up, left)",
      "    return dp[m][n]"
     ]
    },
    {
     "name": "Items by total",
     "use": "Each item is used at most once and you track which totals can be reached, or in how many ways.",
     "java": [
      "int solve(int[] items, int target) {",
      "    int[] ways = new int[target + 1];",
      "    ways[0] = 1; // one way to make 0: pick nothing",
      "    for (int item : items) {",
      "        // high to low so each item is used at most once",
      "        // (low to high lets an item be reused)",
      "        for (int t = target; t >= item; t--) {",
      "            // problem rule: count, best value or yes/no",
      "            ways[t] += ways[t - item];",
      "        }",
      "    }",
      "    return ways[target];",
      "}"
     ],
     "cost": "O(items * target) time, O(target) space",
     "python": [
      "def solve(items: list[int], target: int) -> int:",
      "    ways = [0] * (target + 1)",
      "    ways[0] = 1  # one way to make 0: pick nothing",
      "    for item in items:",
      "        # high to low so each item is used at most once",
      "        # (low to high lets an item be reused)",
      "        for t in range(target, item - 1, -1):",
      "            # problem rule: count, best value or yes/no",
      "            ways[t] += ways[t - item]",
      "    return ways[target]"
     ]
    },
    {
     "name": "Stretches by length",
     "use": "The answer for the stretch i to j is built from shorter stretches inside it.",
     "java": [
      "int solve(int[] a) {",
      "    int n = a.length;",
      "    int[][] dp = new int[n][n];",
      "    // dp[i][i] stays 0: a single element costs nothing",
      "    for (int len = 2; len <= n; len++) {",
      "        for (int i = 0; i + len - 1 < n; i++) {",
      "            int j = i + len - 1;",
      "            dp[i][j] = Integer.MAX_VALUE;",
      "            for (int k = i; k < j; k++) {",
      "                // problem rule: cost of joining at cut k",
      "                int join = a[i] + a[j];",
      "                int cost = dp[i][k] + dp[k + 1][j] + join;",
      "                dp[i][j] = Math.min(dp[i][j], cost);",
      "            }",
      "        }",
      "    }",
      "    return n == 0 ? 0 : dp[0][n - 1];",
      "}"
     ],
     "cost": "O(n^3) time, O(n^2) space",
     "python": [
      "def solve(a: list[int]) -> int:",
      "    n = len(a)",
      "    dp = [[0] * n for _ in range(n)]",
      "    # dp[i][i] stays 0: a single element costs nothing",
      "    for length in range(2, n + 1):",
      "        for i in range(n - length + 1):",
      "            j = i + length - 1",
      "            dp[i][j] = float(\"inf\")",
      "            for k in range(i, j):",
      "                # problem rule: cost of joining at cut k",
      "                join = a[i] + a[j]",
      "                cost = dp[i][k] + dp[k + 1][j] + join",
      "                dp[i][j] = min(dp[i][j], cost)",
      "    return 0 if n == 0 else dp[0][n - 1]"
     ]
    }
   ],
   "mistakes": [
    {
     "slip": {
      "Java": "Mixing up table index and string index, reading s.charAt(i) for cell (i, j)",
      "Python": "Mixing up table index and string index, reading s[i] for cell (i, j)"
     },
     "fix": {
      "Java": "With a table of size m + 1 by n + 1, cell (i, j) looks at s.charAt(i - 1) and t.charAt(j - 1).",
      "Python": "With a table of size m + 1 by n + 1, cell (i, j) looks at s[i - 1] and t[j - 1]."
     }
    },
    {
     "slip": "Leaving the first row and column at 0 when the empty case is not 0",
     "fix": "Fill row 0 and column 0 by hand. In edit distance they are 0, 1, 2 and so on."
    },
    {
     "slip": "Filling cells in an order that reads a cell before it has been computed",
     "fix": "Check which cells the rule reads, then loop so those come first. For stretches, go shortest first."
    },
    {
     "slip": "Shrinking to one row and looping the total upwards when items are single use",
     "fix": "Loop the total from high to low so the row still holds values from before this item."
    },
    {
     "slip": {
      "Java": "Counts or sums overflow int on large inputs",
      "Python": "Forgetting the modulus on large counts, so the numbers grow huge and slow"
     },
     "fix": {
      "Java": "Use long for the table, or apply the modulus the problem gives after every addition.",
      "Python": "Python integers never overflow, but they get slow when very large. Apply the modulus the problem gives after every addition."
     }
    }
   ],
   "tips": [
    "Say what the two indices mean and what one cell stores before you write any loop.",
    "Draw a small table for a tiny example and fill three or four cells by hand to find the rule.",
    "Get the full table working first, then mention that it can shrink to one or two rows."
   ],
   "related": [
    {
     "topic": "1-D DP",
     "why": "Start here when one index is enough to describe a sub-problem."
    },
    {
     "topic": "Graphs",
     "why": "Grid moves in all four directions need BFS or DFS, not a table fill."
    },
    {
     "topic": "Backtracking",
     "why": "The slow try-everything version that a table speeds up by saving answers."
    }
   ]
  }
 },
 "Advanced Graphs": {
  "blurb": "Graph problems where links have costs or where you must build an order from rules. They use named methods such as Dijkstra, Bellman-Ford, Prim and Kruskal on top of basic graph walks.",
  "analogy": "Like a sat-nav: roads have different travel times, so it keeps picking the closest unfinished place, not just any road.",
  "signals": [
   "Edges carry a cost, time or weight and the cheapest route is asked",
   "Connect every point with the least total cost",
   "A route is judged by its worst step, not the sum of steps",
   "A limit on the number of stops or edges in the route",
   "Rules of the form a before b that must be turned into one order",
   "Every edge, such as a ticket, must be used exactly once in one trip"
  ],
  "avoid": [
   "Every edge costs the same: plain breadth-first search is simpler",
   "Only asks whether things are connected: union-find or a basic walk is enough"
  ],
  "groups": [
   {
    "name": "Cheapest path search",
    "note": "Always settle the closest unfinished node next, or relax every edge for a fixed number of rounds.",
    "ids": [
     "dijkstra",
     "path-with-minimum-effort",
     "swim-in-rising-water",
     "cheapest-flights-within-k-stops"
    ]
   },
   {
    "name": "Spanning trees and union-find",
    "note": "Join all nodes with the cheapest links, using group leaders to tell if two nodes are already joined.",
    "ids": [
     "min-cost-to-connect-all-points",
     "greatest-common-divisor-traversal",
     "find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree"
    ]
   },
   {
    "name": "Orders built from rules",
    "note": "Dig the before and after rules out of the input, then write nodes down as they become free (topological sort).",
    "ids": [
     "alien-dictionary",
     "build-a-matrix-with-conditions"
    ]
   },
   {
    "name": "Route using every edge",
    "note": "Walk until stuck while using up edges, and write a node down only when it has no edge left, so the route is built from its end.",
    "ids": [
     "reconstruct-itinerary"
    ]
   }
  ],
  "guide": {
   "choose": [
    {
     "if": "Edges have costs and you want the cheapest route, maybe with a stop limit or judged by its worst step",
     "then": "Cheapest path search"
    },
    {
     "if": "Connect every point at the lowest total cost, or group by a shared link",
     "then": "Spanning trees and union-find"
    },
    {
     "if": "Rules like a before b are hidden in the input and must become one full order",
     "then": "Orders built from rules"
    },
    {
     "if": "Every edge, such as a ticket, must be used exactly once in one trip",
     "then": "Route using every edge"
    }
   ],
   "templates": [
    {
     "name": "Dijkstra with a heap",
     "use": "Cheapest route from one start when no edge cost is negative.",
     "java": [
      "int[] dijkstra(List<List<int[]>> adj, int src) {",
      "    int[] dist = new int[adj.size()];",
      "    Arrays.fill(dist, Integer.MAX_VALUE);",
      "    dist[src] = 0;",
      "    PriorityQueue<int[]> heap =",
      "        new PriorityQueue<>((a, b) -> a[1] - b[1]);",
      "    heap.add(new int[]{src, 0});",
      "    while (!heap.isEmpty()) {",
      "        int[] top = heap.poll();",
      "        int u = top[0];",
      "        if (top[1] > dist[u]) continue; // stale entry",
      "        for (int[] edge : adj.get(u)) { // {v, cost}",
      "            int v = edge[0];",
      "            // cost rule: use max() for worst-step paths",
      "            int cand = dist[u] + edge[1];",
      "            if (cand >= dist[v]) continue;",
      "            dist[v] = cand;",
      "            heap.add(new int[]{v, cand});",
      "        }",
      "    }",
      "    return dist;",
      "}"
     ],
     "cost": "O(edges * log nodes) time, O(nodes + edges) space",
     "python": [
      "import heapq",
      "",
      "def dijkstra(adj: list[list[tuple[int, int]]], src: int) -> list[float]:",
      "    dist = [float(\"inf\")] * len(adj)",
      "    dist[src] = 0",
      "    # heapq is a min-heap on the first field, so cost goes first",
      "    heap = [(0, src)]",
      "    while heap:",
      "        cost, u = heapq.heappop(heap)",
      "        if cost > dist[u]:",
      "            continue  # stale entry",
      "        for v, edge_cost in adj[u]:  # (v, cost)",
      "            # cost rule: use max() for worst-step paths",
      "            cand = dist[u] + edge_cost",
      "            if cand >= dist[v]:",
      "                continue",
      "            dist[v] = cand",
      "            heapq.heappush(heap, (cand, v))",
      "    return dist"
     ]
    },
    {
     "name": "Bellman-Ford with rounds",
     "use": "Cheapest route that may use only a fixed number of edges, or when costs can be negative.",
     "java": [
      "int[] relax(int n, int[][] edges, int src, int rounds) {",
      "    // rounds = most edges allowed, such as stops + 1",
      "    int inf = Integer.MAX_VALUE;",
      "    int[] dist = new int[n];",
      "    Arrays.fill(dist, inf);",
      "    dist[src] = 0;",
      "    for (int i = 0; i < rounds; i++) {",
      "        int[] next = dist.clone(); // freeze this round",
      "        for (int[] e : edges) { // e = {from, to, cost}",
      "            if (dist[e[0]] == inf) continue;",
      "            int cand = dist[e[0]] + e[2];",
      "            if (cand < next[e[1]]) next[e[1]] = cand;",
      "        }",
      "        dist = next;",
      "    }",
      "    return dist; // inf means not reachable",
      "}"
     ],
     "cost": "O(rounds * edges) time, O(nodes) space",
     "python": [
      "def relax(n: int, edges: list[list[int]], src: int, rounds: int) -> list[float]:",
      "    # rounds = most edges allowed, such as stops + 1",
      "    inf = float(\"inf\")",
      "    dist = [inf] * n",
      "    dist[src] = 0",
      "    for _ in range(rounds):",
      "        nxt = dist[:]  # freeze this round",
      "        for e in edges:  # e = [from, to, cost]",
      "            if dist[e[0]] == inf:",
      "                continue",
      "            cand = dist[e[0]] + e[2]",
      "            if cand < nxt[e[1]]:",
      "                nxt[e[1]] = cand",
      "        dist = nxt",
      "    return dist  # inf means not reachable"
     ]
    },
    {
     "name": "Kruskal spanning tree",
     "use": "Join all nodes at the lowest total cost by taking the cheapest edges that do not close a loop.",
     "java": [
      "int kruskal(int n, int[][] edges) { // {a, b, cost}",
      "    Arrays.sort(edges, (x, y) -> x[2] - y[2]);",
      "    int[] lead = new int[n];",
      "    for (int i = 0; i < n; i++) lead[i] = i;",
      "    int total = 0, used = 0;",
      "    for (int[] e : edges) {",
      "        int a = find(lead, e[0]), b = find(lead, e[1]);",
      "        if (a == b) continue; // would close a loop",
      "        lead[a] = b;",
      "        total += e[2]; // problem-specific tally here",
      "        used++;",
      "    }",
      "    return used == n - 1 ? total : -1;",
      "}",
      "",
      "int find(int[] lead, int x) {",
      "    while (lead[x] != x) {",
      "        lead[x] = lead[lead[x]]; // shorten path",
      "        x = lead[x];",
      "    }",
      "    return x;",
      "}"
     ],
     "cost": "O(edges * log edges) time, O(nodes) space",
     "python": [
      "def kruskal(n: int, edges: list[list[int]]) -> int:  # [a, b, cost]",
      "    edges.sort(key=lambda e: e[2])",
      "    lead = list(range(n))",
      "    total = 0",
      "    used = 0",
      "    for e in edges:",
      "        a = find(lead, e[0])",
      "        b = find(lead, e[1])",
      "        if a == b:",
      "            continue  # would close a loop",
      "        lead[a] = b",
      "        total += e[2]  # problem-specific tally here",
      "        used += 1",
      "    return total if used == n - 1 else -1",
      "",
      "def find(lead: list[int], x: int) -> int:",
      "    while lead[x] != x:",
      "        lead[x] = lead[lead[x]]  # shorten path",
      "        x = lead[x]",
      "    return x"
     ]
    }
   ],
   "mistakes": [
    {
     "slip": "Marking a node as done when it is pushed into the heap",
     "fix": "Settle a node only when it is popped. A cheaper entry for it may still be waiting."
    },
    {
     "slip": "Not skipping old heap entries whose cost is worse than the best known",
     "fix": "After popping, compare with dist and continue if the popped cost is larger."
    },
    {
     "slip": "Updating dist in place during a round of Bellman-Ford with a stop limit",
     "fix": "Write into a copy each round so one round never chains two edges together."
    },
    {
     "slip": "Using Dijkstra when some edge costs are negative",
     "fix": "Dijkstra assumes costs never go down. Use Bellman-Ford for negative edges."
    },
    {
     "slip": "Returning the spanning tree total without checking every node was joined",
     "fix": "Count accepted edges. A full tree has exactly nodes minus one of them."
    }
   ],
   "tips": [
    "Name the method and why it fits: Dijkstra for non-negative costs, Bellman-Ford for edge limits.",
    "When the route is judged by its worst step, keep Dijkstra and replace the sum with a max.",
    "For an order built from rules, first say what the nodes and the before edges are, then sort."
   ],
   "related": [
    {
     "topic": "Graphs",
     "why": "Covers BFS, topological order and the basic union-find used here"
    },
    {
     "topic": "Heap / Priority Queue",
     "why": "Dijkstra and Prim both depend on popping the smallest item fast"
    },
    {
     "topic": "Greedy",
     "why": "Dijkstra and Kruskal are greedy: always take the cheapest safe choice"
    }
   ]
  }
 },
 "Arrays & Hashing": {
  "blurb": "Walk through a list once and use a hash set or hash map as a memory, so questions like 'have I seen this before?' are answered instantly instead of by searching again.",
  "analogy": "A coat check: hand over a ticket number and get your coat at once, instead of looking through every coat on the rack.",
  "signals": [
   "Find duplicates, pairs or groups of matching items",
   "Count how often each value or letter appears",
   "How many subarrays (or the longest one) have sum k",
   "Many range-sum questions on a list that never changes",
   "A slow double loop that keeps re-searching the same list"
  ],
  "avoid": [
   "The input is already sorted: two pointers or binary search need no extra memory",
   "You need items in sorted order: a hash map keeps no order"
  ],
  "groups": [
   {
    "name": "One-pass scans",
    "note": "Walk the input once and place or add each item using only its index or its neighbour, with no lookup table.",
    "ids": [
     "concatenation-of-array",
     "longest-common-prefix",
     "encode-and-decode-strings",
     "best-time-to-buy-and-sell-stock-ii"
    ]
   },
   {
    "name": "Seen-before lookups",
    "note": "Store what you have passed in a hash set or map so 'is this value here?' is answered in one step.",
    "ids": [
     "contains-duplicate",
     "two-sum",
     "valid-sudoku",
     "longest-consecutive-sequence",
     "verifying-an-alien-dictionary"
    ]
   },
   {
    "name": "Counting and grouping",
    "note": "Count how often each item appears, or build a key that is the same for every item of a group.",
    "ids": [
     "valid-anagram",
     "group-anagrams",
     "top-k-frequent-elements"
    ]
   },
   {
    "name": "Majority voting",
    "note": "Find a value that fills a large share of the list with one or two candidates and counters instead of a count map.",
    "ids": [
     "majority-element",
     "majority-element-ii"
    ]
   },
   {
    "name": "Build it from an array",
    "note": "Design problems where a plain array plus index arithmetic becomes a hash set, a hash map or a ring-shaped queue.",
    "ids": [
     "design-hashset",
     "design-hashmap",
     "design-circular-queue"
    ]
   },
   {
    "name": "Prefix sums",
    "note": "Precompute running totals or products once so any range is answered from a few stored values.",
    "ids": [
     "running-sum-of-1d-array",
     "range-sum-query-immutable",
     "range-sum-query-2d-immutable",
     "product-of-array-except-self"
    ]
   },
   {
    "name": "Prefix sums with a hash map",
    "note": "A subarray sum is the difference of two running sums, so look up the earlier sum you need in a map.",
    "ids": [
     "subarray-sum-equals-k",
     "maximum-size-subarray-sum-equals-k",
     "subarray-sums-divisible-by-k",
     "continuous-subarray-sum"
    ]
   },
   {
    "name": "In-place rearranging",
    "note": "Move values to where they belong by swapping or overwriting inside the same array, with no second array.",
    "ids": [
     "remove-element",
     "sort-colors",
     "first-missing-positive"
    ]
   },
   {
    "name": "Sorting by hand",
    "note": "Write the sort yourself: split the list, sort the parts, and sometimes count something while the parts are combined.",
    "ids": [
     "quick-sort",
     "count-of-smaller-numbers-after-self"
    ]
   }
  ],
  "guide": {
   "choose": [
    {
     "if": "Each item can be handled from its own index or its neighbour alone, with nothing to look up",
     "then": "One-pass scans"
    },
    {
     "if": "Asks for a duplicate, a matching pair, whether a value is present, or the rank of a letter in a custom order",
     "then": "Seen-before lookups"
    },
    {
     "if": "Asks how often each value or letter appears, or to put alike items into groups",
     "then": "Counting and grouping"
    },
    {
     "if": "One value fills more than half (or a third) of the list and O(1) extra memory is wanted",
     "then": "Majority voting"
    },
    {
     "if": "Asks you to write your own hash set, hash map or fixed-size queue on top of a plain array",
     "then": "Build it from an array"
    },
    {
     "if": "Many range sum or product questions on an array that never changes",
     "then": "Prefix sums"
    },
    {
     "if": "Count or find the longest subarray whose sum is k or is divisible by k",
     "then": "Prefix sums with a hash map"
    },
    {
     "if": "Must reorder or remove items inside the same array using O(1) extra memory",
     "then": "In-place rearranging"
    },
    {
     "if": "Asks you to write the sort yourself, or to count pairs that are out of order",
     "then": "Sorting by hand"
    }
   ],
   "templates": [
    {
     "name": "Seen map lookup",
     "use": "Each item needs a partner or an earlier copy of itself, and you want to find it in one pass.",
     "java": [
      "int[] findPair(int[] nums, int target) {",
      "    Map<Integer, Integer> seen = new HashMap<>();",
      "    for (int i = 0; i < nums.length; i++) {",
      "        // problem-specific: the key this item looks for",
      "        int need = target - nums[i];",
      "        if (seen.containsKey(need)) {",
      "            return new int[] {seen.get(need), i};",
      "        }",
      "        seen.put(nums[i], i); // store after the check",
      "    }",
      "    return new int[0];",
      "}"
     ],
     "cost": "O(n) time, O(n) space",
     "python": [
      "def find_pair(nums: list[int], target: int) -> list[int]:",
      "    seen = {}",
      "    for i in range(len(nums)):",
      "        # problem-specific: the key this item looks for",
      "        need = target - nums[i]",
      "        if need in seen:",
      "            return [seen[need], i]",
      "        seen[nums[i]] = i  # store after the check",
      "    return []"
     ]
    },
    {
     "name": "Prefix sum array",
     "use": "The array never changes and you must answer many range sum questions quickly.",
     "java": [
      "int[] buildPrefix(int[] nums) {",
      "    // prefix[i] = sum of the first i items",
      "    int[] prefix = new int[nums.length + 1];",
      "    for (int i = 0; i < nums.length; i++) {",
      "        prefix[i + 1] = prefix[i] + nums[i];",
      "    }",
      "    return prefix;",
      "}",
      "",
      "int rangeSum(int[] prefix, int left, int right) {",
      "    // problem-specific: combine two stored totals",
      "    return prefix[right + 1] - prefix[left];",
      "}"
     ],
     "cost": "O(n) to build, O(1) per question, O(n) space",
     "python": [
      "def build_prefix(nums: list[int]) -> list[int]:",
      "    # prefix[i] = sum of the first i items",
      "    prefix = [0] * (len(nums) + 1)",
      "    for i in range(len(nums)):",
      "        prefix[i + 1] = prefix[i] + nums[i]",
      "    return prefix",
      "",
      "def range_sum(prefix: list[int], left: int, right: int) -> int:",
      "    # problem-specific: combine two stored totals",
      "    return prefix[right + 1] - prefix[left]"
     ]
    },
    {
     "name": "Running sum with map",
     "use": "Count subarrays that hit a target sum, even when the numbers can be negative.",
     "java": [
      "int countSubarrays(int[] nums, int k) {",
      "    // how many times each running sum has appeared",
      "    Map<Integer, Integer> count = new HashMap<>();",
      "    count.put(0, 1); // the empty start, before any item",
      "    int sum = 0;",
      "    int answer = 0;",
      "    for (int x : nums) {",
      "        sum += x;",
      "        // problem-specific: the earlier sum that pairs up",
      "        answer += count.getOrDefault(sum - k, 0);",
      "        count.merge(sum, 1, Integer::sum);",
      "    }",
      "    return answer;",
      "}"
     ],
     "cost": "O(n) time, O(n) space",
     "python": [
      "from collections import defaultdict",
      "",
      "def count_subarrays(nums: list[int], k: int) -> int:",
      "    # how many times each running sum has appeared",
      "    count = defaultdict(int)",
      "    count[0] = 1  # the empty start, before any item",
      "    total = 0",
      "    answer = 0",
      "    for x in nums:",
      "        total += x",
      "        # problem-specific: the earlier sum that pairs up",
      "        answer += count.get(total - k, 0)",
      "        count[total] += 1",
      "    return answer"
     ]
    }
   ],
   "mistakes": [
    {
     "slip": "Storing the current item in the map before checking for its partner",
     "fix": "Check first, then store, so an item can never be paired with itself."
    },
    {
     "slip": "Forgetting to seed the running-sum map with sum 0",
     "fix": "Put (0, 1) for counts or (0, -1) for indexes first, so subarrays starting at index 0 are found."
    },
    {
     "slip": "Mixing up prefix sum indexes and being off by one",
     "fix": "Make the prefix array one longer than the input. Range left..right is prefix[right + 1] - prefix[left]."
    },
    {
     "slip": {
      "Java": "Using Java's % on a negative running sum and getting a negative remainder",
      "Python": "Assuming % behaves the same in every language on a negative running sum"
     },
     "fix": {
      "Java": "Normalise with ((sum % k) + k) % k before using the remainder as a map key.",
      "Python": "Python's % already gives a remainder from 0 to k - 1 for a positive k, so total % k is safe as a dictionary key. Say so, because Java and C++ need an extra step."
     }
    },
    {
     "slip": {
      "Java": "Using an int[] or char[] directly as a HashMap key",
      "Python": "Using a list directly as a dictionary key"
     },
     "fix": {
      "Java": "Arrays compare by identity in Java. Build a String key instead, such as the sorted letters.",
      "Python": "A list is not hashable, so Python raises TypeError. Build a tuple or a string key instead, such as the sorted letters joined."
     }
    }
   ],
   "tips": [
    {
     "Java": "Say the slow double-loop answer first, then name what the inner loop keeps re-searching. That is what the map stores.",
     "Python": "Say the slow double-loop answer first, then name what the inner loop keeps re-searching. That is what the dictionary stores."
    },
    "State the trade aloud: you spend O(n) extra memory to cut the time from O(n^2) to O(n).",
    {
     "Java": "For lowercase letters an int[26] counter is simpler and faster than a HashMap. Mention it.",
     "Python": "For lowercase letters a list of 26 counts is simple and fast, and collections.Counter is the shortest to write. Mention both."
    }
   ],
   "related": [
    {
     "topic": "Two Pointers",
     "why": "If the input is sorted, two pointers find pairs with no extra memory."
    },
    {
     "topic": "Sliding Window",
     "why": "Contiguous runs with only positive numbers are often simpler as a window."
    },
    {
     "topic": "Heap / Priority Queue",
     "why": "Top k questions start with a count map and finish with a heap."
    }
   ]
  }
 },
 "Backtracking": {
  "blurb": "Build an answer one choice at a time. When a choice leads to a dead end, undo it and try the next one, so every valid option gets explored.",
  "analogy": "Like walking a maze: at each fork pick a path, and when you hit a wall walk back to the fork and try another.",
  "signals": [
   "Asks for all combinations, subsets, permutations or arrangements",
   "Input is small, often 20 items or fewer",
   "Each step is a choice among a few options, with rules to check",
   "Place items on a board so that no rule is broken",
   "Split a string into every valid set of pieces"
  ],
  "avoid": [
   "Only a count or a best value is asked and states repeat: use dynamic programming",
   "A sorted pick or a single pass already gives the answer: use greedy"
  ],
  "groups": [
   {
    "name": "Take or skip subsets",
    "note": "For each item decide to take it or skip it, then move on to the next item.",
    "ids": [
     "subsets",
     "sum-of-all-subsets-xor-total",
     "subsets-ii"
    ]
   },
   {
    "name": "Combinations to a target",
    "note": "Only move forward through the list, and stop a branch as soon as it passes the size or sum limit.",
    "ids": [
     "combinations",
     "combination-sum-iii",
     "combination-sum",
     "combination-sum-ii"
    ]
   },
   {
    "name": "Permutations and orderings",
    "note": "Fill one position at a time with an item that is not used yet, and reject a bad item the moment it is placed.",
    "ids": [
     "permutations",
     "beautiful-arrangement",
     "permutations-ii",
     "palindrome-permutation-ii"
    ]
   },
   {
    "name": "Building and cutting strings",
    "note": "Add one character or cut off one valid piece, then solve the rest of the string the same way.",
    "ids": [
     "letter-combinations-of-a-phone-number",
     "generate-parentheses",
     "palindrome-partitioning",
     "word-break-ii"
    ]
   },
   {
    "name": "The k-th in order",
    "note": "Only one answer from the sorted list is wanted: count answers as they are built in sorted order, or skip whole blocks of them with arithmetic.",
    "ids": [
     "kth-happy-string",
     "permutation-sequence"
    ]
   },
   {
    "name": "Filling equal buckets",
    "note": "Sort biggest first, drop each item into a bucket that still has room, and undo on a dead end.",
    "ids": [
     "partition-to-k-equal-sum-subsets",
     "matchsticks-to-square"
    ]
   },
   {
    "name": "Boards and grids",
    "note": "Place one piece or letter, check the rules, go deeper, and remove it when no move is left.",
    "ids": [
     "word-search",
     "n-queens",
     "n-queens-ii",
     "sudoku-solver"
    ]
   }
  ],
  "guide": {
   "choose": [
    {
     "if": "Asks for every subset, or a value computed over all subsets",
     "then": "Take or skip subsets"
    },
    {
     "if": "Pick k items, or items that add up to a target, where order does not matter",
     "then": "Combinations to a target"
    },
    {
     "if": "Asks for every ordering of the items, or to count the orderings that obey a rule",
     "then": "Permutations and orderings"
    },
    {
     "if": "Build every valid string, or split a string into valid pieces",
     "then": "Building and cutting strings"
    },
    {
     "if": "Asks for only the k-th answer in sorted (dictionary) order",
     "then": "The k-th in order"
    },
    {
     "if": "Split numbers into k groups that all have the same sum",
     "then": "Filling equal buckets"
    },
    {
     "if": "Place pieces or trace a path on a grid under row, column or cell rules",
     "then": "Boards and grids"
    }
   ],
   "templates": [
    {
     "name": "Choose, explore, undo",
     "use": "Subsets and combinations: only look forward from start so each group appears once.",
     "java": [
      "void backtrack(int[] nums, int start,",
      "        List<Integer> path, List<List<Integer>> res) {",
      "    // problem-specific: record only when path is valid",
      "    res.add(new ArrayList<>(path));      // save a copy",
      "    for (int i = start; i < nums.length; i++) {",
      "        // skip equal neighbours (input must be sorted)",
      "        if (i > start && nums[i] == nums[i - 1]) {",
      "            continue;",
      "        }",
      "        path.add(nums[i]);                   // choose",
      "        backtrack(nums, i + 1, path, res);   // explore",
      "        path.remove(path.size() - 1);        // undo",
      "    }",
      "}"
     ],
     "cost": "O(n * 2^n) time, O(n) extra space",
     "python": [
      "def backtrack(nums: list[int], start: int,",
      "              path: list[int], res: list[list[int]]) -> None:",
      "    # problem-specific: record only when path is valid",
      "    res.append(path[:])                      # save a copy",
      "    for i in range(start, len(nums)):",
      "        # skip equal neighbours (input must be sorted)",
      "        if i > start and nums[i] == nums[i - 1]:",
      "            continue",
      "        path.append(nums[i])                 # choose",
      "        backtrack(nums, i + 1, path, res)    # explore",
      "        path.pop()                           # undo"
     ]
    },
    {
     "name": "Permutations with used",
     "use": "Orderings: every position may take any item that is not already in the path.",
     "java": [
      "void permute(int[] nums, boolean[] used,",
      "        List<Integer> path, List<List<Integer>> res) {",
      "    if (path.size() == nums.length) {",
      "        res.add(new ArrayList<>(path));  // save a copy",
      "        return;",
      "    }",
      "    for (int i = 0; i < nums.length; i++) {",
      "        if (used[i]) continue;",
      "        // problem-specific: skip rule-breaking choices",
      "        used[i] = true;                  // choose",
      "        path.add(nums[i]);",
      "        permute(nums, used, path, res);  // explore",
      "        path.remove(path.size() - 1);    // undo",
      "        used[i] = false;",
      "    }",
      "}"
     ],
     "cost": "O(n * n!) time, O(n) extra space",
     "python": [
      "def permute(nums: list[int], used: list[bool],",
      "            path: list[int], res: list[list[int]]) -> None:",
      "    if len(path) == len(nums):",
      "        res.append(path[:])              # save a copy",
      "        return",
      "    for i in range(len(nums)):",
      "        if used[i]:",
      "            continue",
      "        # problem-specific: skip rule-breaking choices",
      "        used[i] = True                   # choose",
      "        path.append(nums[i])",
      "        permute(nums, used, path, res)   # explore",
      "        path.pop()                       # undo",
      "        used[i] = False"
     ]
    },
    {
     "name": "Grid search with undo",
     "use": "Trace a path on a board: mark the cell, try the four neighbours, then restore the cell.",
     "java": [
      "boolean dfs(char[][] g, int r, int c, String w, int k) {",
      "    if (k == w.length()) return true;    // all matched",
      "    if (r < 0 || c < 0 || r >= g.length",
      "            || c >= g[0].length) return false;",
      "    // problem-specific: is this cell allowed right now?",
      "    if (g[r][c] != w.charAt(k)) return false;",
      "    char keep = g[r][c];",
      "    g[r][c] = '#';                       // mark as used",
      "    boolean ok = dfs(g, r + 1, c, w, k + 1)",
      "            || dfs(g, r - 1, c, w, k + 1)",
      "            || dfs(g, r, c + 1, w, k + 1)",
      "            || dfs(g, r, c - 1, w, k + 1);",
      "    g[r][c] = keep;                      // undo the mark",
      "    return ok;",
      "}"
     ],
     "cost": "O(cells * 3^L) time for path length L, O(L) space",
     "python": [
      "def dfs(g: list[list[str]], r: int, c: int, w: str, k: int) -> bool:",
      "    if k == len(w):",
      "        return True                      # all matched",
      "    if r < 0 or c < 0 or r >= len(g) or c >= len(g[0]):",
      "        return False",
      "    # problem-specific: is this cell allowed right now?",
      "    if g[r][c] != w[k]:",
      "        return False",
      "    keep = g[r][c]",
      "    g[r][c] = \"#\"                        # mark as used",
      "    ok = (dfs(g, r + 1, c, w, k + 1)",
      "          or dfs(g, r - 1, c, w, k + 1)",
      "          or dfs(g, r, c + 1, w, k + 1)",
      "          or dfs(g, r, c - 1, w, k + 1))",
      "    g[r][c] = keep                       # undo the mark",
      "    return ok"
     ]
    }
   ],
   "mistakes": [
    {
     "slip": "Adding path itself to the results, so every saved answer ends up empty",
     "fix": {
      "Java": "Save a fresh copy of path (a new ArrayList). The same list object keeps changing after you add it.",
      "Python": "Save a fresh copy of path (path[:] or list(path)). The same list object keeps changing after you add it."
     }
    },
    {
     "slip": "Forgetting to undo a choice after the recursive call returns",
     "fix": "Pair every add, mark or placement with the matching remove, unmark or lift right after the call."
    },
    {
     "slip": "Getting duplicate answers when the input has repeated values",
     "fix": "Sort first, then skip a value equal to the previous one at the same depth (i > start)."
    },
    {
     "slip": "Passing i instead of i + 1 (or the reverse) to the next call",
     "fix": "Pass i when an item may be reused, as in Combination Sum. Pass i + 1 when each item is used once."
    },
    {
     "slip": "Exploring branches that can no longer succeed",
     "fix": "Check limits before recursing: stop when the sum passes the target or a rule is already broken."
    }
   ],
   "tips": [
    "Draw the decision tree for a tiny input first. Each level is one choice and each leaf is one answer.",
    "State the cost as number of leaves times work per leaf, such as 2^n subsets times n to copy each one.",
    "If only a count or a best value is asked and states repeat, say you would switch to dynamic programming.",
    "If only the k-th answer is asked, try choices in sorted order and stop at the k-th leaf. If every branch has the same known size, skip whole branches with division instead of walking them."
   ],
   "related": [
    {
     "topic": "1-D DP",
     "why": "When only a count or best value is needed, saved repeated states replace the full search."
    },
    {
     "topic": "Graphs",
     "why": "Grid backtracking is depth-first search that unmarks cells on the way back."
    },
    {
     "topic": "Tries",
     "why": "A trie cuts off board searches early when no word starts with the current letters."
    }
   ]
  }
 },
 "Binary Search": {
  "blurb": "Look at the middle of a sorted range, decide which half cannot hold the answer and throw it away. Repeating this finds the answer in very few steps.",
  "analogy": "Finding a word in a paper dictionary: open at the middle, see if your word is before or after, and repeat on that half.",
  "signals": [
   "The input is sorted, or sorted and then rotated",
   "The statement asks for O(log n) time",
   "Find the smallest or largest value for which a check passes",
   "Find the first or last position where something becomes true"
  ],
  "avoid": [
   "Unsorted data with no yes/no rule that flips only once",
   "A single look-up in a small unsorted list: a plain scan or a hash map is simpler"
  ],
  "groups": [
   {
    "name": "Find an exact target",
    "note": "Compare the middle item with the target and keep only the half that can still contain it.",
    "ids": [
     "binary-search",
     "guess-number-higher-or-lower",
     "search-a-2d-matrix"
    ]
   },
   {
    "name": "Find a boundary",
    "note": "Do not stop at a hit: keep halving until lo and hi close in on the first or last position where a rule holds.",
    "ids": [
     "search-insert-position",
     "first-bad-version",
     "find-first-and-last-position-of-element-in-sorted-array"
    ]
   },
   {
    "name": "Rotated and mountain arrays",
    "note": "The array is not fully sorted, but the middle and a neighbour or an end still tell which half to keep.",
    "ids": [
     "peak-index-in-a-mountain-array",
     "find-peak-element",
     "find-minimum-in-rotated-sorted-array",
     "search-in-rotated-sorted-array",
     "search-in-rotated-sorted-array-ii",
     "find-in-mountain-array"
    ]
   },
   {
    "name": "Search on the answer",
    "note": "Guess a value for the answer, test it with a simple pass, then halve the range of possible answers.",
    "ids": [
     "sqrt-x",
     "koko-eating-bananas",
     "minimized-maximum-of-products-distributed-to-any-store",
     "minimum-limit-of-balls-in-a-bag",
     "capacity-to-ship-packages-within-d-days",
     "magnetic-force-between-two-balls",
     "split-array-largest-sum"
    ]
   },
   {
    "name": "Sorted matrix staircase",
    "note": "Rows and columns are both sorted, so start at a corner and each step rules out a whole row or column.",
    "ids": [
     "count-negative-numbers-in-a-sorted-matrix",
     "search-a-2d-matrix-ii",
     "kth-smallest-element-in-a-sorted-matrix"
    ]
   },
   {
    "name": "Floor and ceiling lookups",
    "note": "Keep stored values in sorted order and ask for the nearest one at or below, or at or above, a number.",
    "ids": [
     "time-based-key-value-store",
     "max-sum-of-rectangle-no-larger-than-k"
    ]
   },
   {
    "name": "Cut two sorted lists",
    "note": "Binary search for a cut position in one list; the cut in the other list follows from it.",
    "ids": [
     "median-of-two-sorted-arrays"
    ]
   }
  ],
  "guide": {
   "choose": [
    {
     "if": "Sorted array or a number range, find one exact target",
     "then": "Find an exact target"
    },
    {
     "if": "Find the first or last position where a yes/no rule flips, or where a value would be inserted",
     "then": "Find a boundary"
    },
    {
     "if": "Sorted array was rotated, or values rise then fall, and you need a peak, minimum or target",
     "then": "Rotated and mountain arrays"
    },
    {
     "if": "Find the smallest or largest speed, size or limit for which a check still passes",
     "then": "Search on the answer"
    },
    {
     "if": "Grid where every row and every column is sorted",
     "then": "Sorted matrix staircase"
    },
    {
     "if": "Values are stored in sorted order and you need the nearest one at or below, or at or above, a number",
     "then": "Floor and ceiling lookups"
    },
    {
     "if": "Median or kth of two sorted lists without merging them",
     "then": "Cut two sorted lists"
    }
   ],
   "templates": [
    {
     "name": "Exact match search",
     "use": "The data is sorted and you want the index of one target value.",
     "java": [
      "int search(int[] a, int target) {",
      "    int lo = 0, hi = a.length - 1;",
      "    while (lo <= hi) {",
      "        int mid = lo + (hi - lo) / 2; // no overflow",
      "        if (a[mid] == target) return mid;",
      "        // problem rule: decide which half to drop",
      "        if (a[mid] < target) lo = mid + 1;",
      "        else hi = mid - 1;",
      "    }",
      "    return -1; // lo is where target would be inserted",
      "}"
     ],
     "cost": "O(log n) time, O(1) space",
     "python": [
      "def search(a: list[int], target: int) -> int:",
      "    lo, hi = 0, len(a) - 1",
      "    while lo <= hi:",
      "        mid = lo + (hi - lo) // 2  # no overflow",
      "        if a[mid] == target:",
      "            return mid",
      "        # problem rule: decide which half to drop",
      "        if a[mid] < target:",
      "            lo = mid + 1",
      "        else:",
      "            hi = mid - 1",
      "    return -1  # lo is where target would be inserted"
     ]
    },
    {
     "name": "First value that passes",
     "use": "A yes/no check is false up to some point and true after it, and you want that first true value.",
     "java": [
      "int firstTrue(int lo, int hi) {",
      "    // lo..hi holds every possible answer, hi must pass",
      "    while (lo < hi) {",
      "        int mid = lo + (hi - lo) / 2;",
      "        if (ok(mid)) hi = mid;  // mid works, try smaller",
      "        else lo = mid + 1;      // mid fails, go bigger",
      "    }",
      "    return lo;",
      "}",
      "",
      "boolean ok(int guess) {",
      "    // problem check: one simple pass over the input",
      "    return true;",
      "}"
     ],
     "cost": "O(log(range) * check) time, O(1) space",
     "python": [
      "def first_true(lo: int, hi: int) -> int:",
      "    # lo..hi holds every possible answer, hi must pass",
      "    while lo < hi:",
      "        mid = lo + (hi - lo) // 2",
      "        if ok(mid):",
      "            hi = mid      # mid works, try smaller",
      "        else:",
      "            lo = mid + 1  # mid fails, go bigger",
      "    return lo",
      "",
      "def ok(guess: int) -> bool:",
      "    # problem check: one simple pass over the input",
      "    return True"
     ]
    },
    {
     "name": "Matrix staircase walk",
     "use": "Rows and columns are both sorted, so each step from the top right corner drops a row or column.",
     "java": [
      "boolean staircase(int[][] m, int target) {",
      "    int r = 0, c = m[0].length - 1; // top right corner",
      "    while (r < m.length && c >= 0) {",
      "        if (m[r][c] == target) return true;",
      "        // problem rule: count or record here if needed",
      "        if (m[r][c] > target) c--; // column is too big",
      "        else r++;                  // row is too small",
      "    }",
      "    return false;",
      "}"
     ],
     "cost": "O(rows + cols) time, O(1) space",
     "python": [
      "def staircase(m: list[list[int]], target: int) -> bool:",
      "    r, c = 0, len(m[0]) - 1  # top right corner",
      "    while r < len(m) and c >= 0:",
      "        if m[r][c] == target:",
      "            return True",
      "        # problem rule: count or record here if needed",
      "        if m[r][c] > target:",
      "            c -= 1  # column is too big",
      "        else:",
      "            r += 1  # row is too small",
      "    return False"
     ]
    }
   ],
   "mistakes": [
    {
     "slip": {
      "Java": "Writing mid = (lo + hi) / 2, which overflows for large indexes",
      "Python": "Writing mid = (lo + hi) / 2, which gives a float and breaks indexing"
     },
     "fix": {
      "Java": "Use mid = lo + (hi - lo) / 2 so the sum never goes past the int limit.",
      "Python": "Use mid = (lo + hi) // 2. Python integers do not overflow, so the lo + (hi - lo) // 2 form is not needed, but know why other languages use it."
     }
    },
    {
     "slip": "Mixing the two loop styles, such as a strict loop test with hi = mid - 1",
     "fix": "Pick one. Loop while lo is at most hi with mid + 1 and mid - 1, or while lo is below hi with hi = mid."
    },
    {
     "slip": "Setting lo = mid with a rounded down mid, which loops forever",
     "fix": "When the move is lo = mid, round mid up: mid = lo + (hi - lo + 1) / 2."
    },
    {
     "slip": "Search on the answer with a range that misses the real answer",
     "fix": "Set lo to the smallest possible answer and hi to one that surely passes, such as the max or the sum."
    },
    {
     "slip": "Rotated array: comparing mid only with the target",
     "fix": "First find which half is sorted by comparing a[mid] with a[lo] or a[hi], then test that half."
    }
   ],
   "tips": [
    "Say out loud what lo and hi mean and what stays true each loop. That is the invariant.",
    "If a bigger guess always makes the check easier, you can binary search the answer.",
    "Test your loop on arrays of size 1 and 2 before coding the rest. Most bugs show there."
   ],
   "related": [
    {
     "topic": "Two Pointers",
     "why": "Sorted input also allows two ends moving inward in one pass."
    },
    {
     "topic": "Greedy",
     "why": "The check inside search on the answer is usually a simple greedy pass."
    },
    {
     "topic": "Arrays & Hashing",
     "why": "Running totals (prefix sums) kept in sorted order turn 'sum at most k' into a nearest-value lookup."
    }
   ]
  }
 },
 "Bit Manipulation": {
  "blurb": "Work directly on the 0s and 1s that make up a number, using AND, OR, XOR and shifts instead of ordinary arithmetic.",
  "analogy": "Like a row of light switches: you flip, test or compare individual switches instead of reading the whole row as a number.",
  "signals": [
   "Every value appears twice except one, or exactly one is missing",
   "Asks to count, test, set or flip the 1 bits of a number",
   "Asks for the XOR, AND or OR of a range or of subarrays",
   "Add or compare without using + or extra memory",
   "A small set, such as 26 letters, that fits in one integer"
  ],
  "avoid": [
   "Values pair up but you need counts or positions: a hash map is clearer",
   "The set has more members than an integer has bits"
  ],
  "groups": [
   {
    "name": "Single bit tricks",
    "note": "Shift, mask and n & (n - 1) let you read, count or clear one bit at a time.",
    "ids": [
     "number-of-1-bits",
     "power-of-two",
     "power-of-four",
     "hamming-distance",
     "reverse-bits",
     "counting-bits"
    ]
   },
   {
    "name": "XOR cancels pairs",
    "note": "XOR of a value with itself is 0, so everything that appears twice disappears.",
    "ids": [
     "single-number",
     "missing-number",
     "single-number-iii",
     "decode-xored-permutation"
    ]
   },
   {
    "name": "Subarray XOR and OR",
    "note": "Carry a running XOR, or a small set of ORs ending at each index, forward through the array so subarray answers come from stored values.",
    "ids": [
     "xor-queries-of-a-subarray",
     "count-triplets-that-can-form-two-arrays-of-equal-xor",
     "bitwise-ors-of-subarrays"
    ]
   },
   {
    "name": "Column by column",
    "note": "Treat each bit position on its own and decide what that column of the answer must be.",
    "ids": [
     "minimum-flips-to-make-a-or-b-equal-to-c",
     "single-number-ii",
     "bitwise-and-of-numbers-range",
     "minimum-array-end"
    ]
   },
   {
    "name": "Carries and overflow",
    "note": "Process one digit or bit at a time, pass the carry on to the next position, and check the result still fits.",
    "ids": [
     "add-binary",
     "sum-of-two-integers",
     "reverse-integer",
     "divide-two-integers"
    ]
   },
   {
    "name": "Bits as a set",
    "note": "Pack a small set, such as the letters of a word, into one integer so comparing two sets is a single operation.",
    "ids": [
     "maximum-product-of-word-lengths"
    ]
   }
  ],
  "guide": {
   "choose": [
    {
     "if": "Count, test, clear or reverse the 1 bits of one number, or check a power of two",
     "then": "Single bit tricks"
    },
    {
     "if": "Every value appears twice except one or two, or one number of a range is missing",
     "then": "XOR cancels pairs"
    },
    {
     "if": "Many questions about the XOR of ranges, or all the ORs of subarrays of the same array",
     "then": "Subarray XOR and OR"
    },
    {
     "if": "Each bit position of the answer can be decided on its own, such as flips or thrice repeats",
     "then": "Column by column"
    },
    {
     "if": "Add or divide numbers without + or /, or rebuild a number digit by digit without overflow",
     "then": "Carries and overflow"
    },
    {
     "if": "A small set, such as the letters in a word, must be stored and compared quickly",
     "then": "Bits as a set"
    }
   ],
   "templates": [
    {
     "name": "XOR everything",
     "use": "Values that appear twice cancel out, so the XOR of all of them leaves the odd one.",
     "java": [
      "int solve(int[] nums) {",
      "    int acc = 0; // x ^ 0 is x, so 0 is a safe start",
      "    for (int x : nums) {",
      "        acc ^= x; // equal values cancel: x ^ x is 0",
      "    }",
      "    // problem rule: also XOR in the indexes or the",
      "    // full expected range when a value is missing",
      "    return acc;",
      "}"
     ],
     "cost": "O(n) time, O(1) space",
     "python": [
      "def solve(nums: list[int]) -> int:",
      "    acc = 0  # x ^ 0 is x, so 0 is a safe start",
      "    for x in nums:",
      "        acc ^= x  # equal values cancel: x ^ x is 0",
      "    # problem rule: also XOR in the indexes or the",
      "    # full expected range when a value is missing",
      "    return acc"
     ]
    },
    {
     "name": "Scan the 32 bits",
     "use": "Look at each bit position on its own and build the answer one bit at a time.",
     "java": [
      "int solve(int[] nums) {",
      "    int result = 0;",
      "    for (int bit = 0; bit < 32; bit++) {",
      "        int ones = 0; // how many numbers have this bit",
      "        for (int x : nums) {",
      "            ones += (x >>> bit) & 1;",
      "        }",
      "        // problem rule: should this bit be in the answer?",
      "        if (ones % 3 != 0) {",
      "            result |= 1 << bit;",
      "        }",
      "    }",
      "    return result;",
      "}"
     ],
     "cost": "O(32 * n) time, O(1) space",
     "python": [
      "def solve(nums: list[int]) -> int:",
      "    result = 0",
      "    for bit in range(32):",
      "        ones = 0  # how many numbers have this bit",
      "        for x in nums:",
      "            ones += (x >> bit) & 1",
      "        # problem rule: should this bit be in the answer?",
      "        if ones % 3 != 0:",
      "            result |= 1 << bit",
      "    # Python ints have no fixed width: bit 31 set means negative",
      "    if result >= 1 << 31:",
      "        result -= 1 << 32",
      "    return result"
     ]
    },
    {
     "name": "Clear lowest 1 bit",
     "use": "Count or walk through only the 1 bits of a number, skipping all the 0 bits.",
     "java": [
      "int solve(int n) {",
      "    int count = 0;",
      "    while (n != 0) {",
      "        // problem rule: use the lowest 1 bit, n & -n",
      "        n &= n - 1; // removes the lowest 1 bit",
      "        count++;",
      "    }",
      "    return count;",
      "}"
     ],
     "cost": "O(number of 1 bits) time, O(1) space",
     "python": [
      "def solve(n: int) -> int:",
      "    n &= 0xFFFFFFFF  # view n as 32 bits, so negatives also end",
      "    count = 0",
      "    while n != 0:",
      "        # problem rule: use the lowest 1 bit, n & -n",
      "        n &= n - 1  # removes the lowest 1 bit",
      "        count += 1",
      "    return count"
     ]
    }
   ],
   "mistakes": [
    {
     "slip": "Using >> on a negative number, which keeps filling with 1s so the loop never ends",
     "fix": "Use >>> (shift right and fill with 0s) or loop a fixed 32 times."
    },
    {
     "slip": {
      "Java": "Writing n & 1 == 0, which Java reads as n & (1 == 0) and will not compile",
      "Python": "Writing n & 1 == 0, which Python reads as n & (1 == 0) and so is always 0"
     },
     "fix": {
      "Java": "Always put brackets around the bit part: (n & 1) == 0.",
      "Python": "Always put brackets around the bit part: (n & 1) == 0."
     }
    },
    {
     "slip": {
      "Java": "Looping while (n > 0), which skips numbers whose top bit is set",
      "Python": "Looping on a negative number, which never ends because Python integers have no top bit"
     },
     "fix": {
      "Java": "Loop while (n != 0), because a set top bit makes an int negative in Java.",
      "Python": "Mask first with n & 0xFFFFFFFF to get the 32-bit pattern, then loop while n != 0."
     }
    },
    {
     "slip": {
      "Java": "Shifting 1 << bit when bit can be 32 or more and the answer is a long",
      "Python": "Expecting 1 << bit to wrap round at 32 bits as it does in Java or C++"
     },
     "fix": {
      "Java": "Write 1L << bit. An int shift wraps round after 31.",
      "Python": "Python shifts never wrap, so results can grow past 32 bits. Mask with & 0xFFFFFFFF when the problem means a 32-bit number, and convert back to a negative if the top bit is set."
     }
    },
    {
     "slip": "Forgetting the power of two check fails for 0 and negative numbers",
     "fix": "Test n > 0 as well as (n & (n - 1)) == 0."
    }
   ],
   "tips": [
    "Write a small number such as 6 in binary (110) and run your operations on it by hand.",
    "Know the core facts by heart: x ^ x is 0, x & (x - 1) clears the lowest 1 bit, x & -x keeps only it.",
    "Offer the hash map answer first if it is simpler, then show the bit trick as the O(1) space upgrade."
   ],
   "related": [
    {
     "topic": "Arrays & Hashing",
     "why": "A hash map solves most pairing problems when extra memory is allowed."
    },
    {
     "topic": "Math & Geometry",
     "why": "Digit by digit work with a carry uses the same loop shape."
    },
    {
     "topic": "Backtracking",
     "why": "A bitmask is a compact way to record which items are already used."
    }
   ]
  }
 },
 "Graphs": {
  "blurb": "A graph is a set of things (nodes) joined by links (edges). Most problems come down to walking the links in an orderly way and remembering where you have already been.",
  "analogy": "Like a map of towns and roads: you answer questions by travelling the roads and ticking off towns you have visited.",
  "signals": [
   "A grid of cells where neighbours touch, such as islands or walls",
   "Pairs like [a, b] meaning a is linked to b or a must come before b",
   "Asks if things are connected, or how many separate groups exist",
   "Fewest steps or moves from a start to a goal",
   "Asks for a valid order of tasks with prerequisites"
  ],
  "avoid": [
   "Edges have different costs and the cheapest route is asked: use Dijkstra, not BFS",
   "The data is a plain tree with a root: a simple tree walk is enough"
  ],
  "groups": [
   {
    "name": "Grid flood fill",
    "note": "Look at a cell's four neighbours, spread from a start cell to all cells joined to it, and mark each one so it is never visited twice.",
    "ids": [
     "island-perimeter",
     "number-of-islands",
     "max-area-of-island",
     "surrounded-regions",
     "pacific-atlantic-water-flow"
    ]
   },
   {
    "name": "Walking a general graph",
    "note": "Read the edge list into counts or neighbour lists, then visit every node once while carrying a little extra information.",
    "ids": [
     "find-the-town-judge",
     "graph-valid-tree",
     "clone-graph",
     "is-graph-bipartite",
     "evaluate-division"
    ]
   },
   {
    "name": "Fewest steps with BFS",
    "note": "Spread out one ring at a time from a single start; the first time the goal is reached is the shortest way.",
    "ids": [
     "shortest-path-in-binary-matrix",
     "open-the-lock",
     "word-ladder"
    ]
   },
   {
    "name": "BFS from many starts",
    "note": "Put every start in the queue first and run one search, so each cell is reached from its nearest start.",
    "ids": [
     "walls-and-gates",
     "rotting-oranges"
    ]
   },
   {
    "name": "Ordering with prerequisites",
    "note": "Keep taking a node that waits for nothing (or a leaf), then free the nodes that were waiting on it.",
    "ids": [
     "course-schedule",
     "course-schedule-ii",
     "parallel-courses",
     "sequence-reconstruction",
     "minimum-height-trees"
    ]
   },
   {
    "name": "Merging groups with union-find",
    "note": "Give every node a group leader and merge two groups whenever an edge joins them.",
    "ids": [
     "number-of-connected-components-in-an-undirected-graph",
     "redundant-connection",
     "accounts-merge",
     "smallest-string-with-swaps",
     "number-of-islands-ii"
    ]
   },
   {
    "name": "Reachability table",
    "note": "Fill a table once that says for every pair whether the first node leads to the second, then answer each question with one look-up.",
    "ids": [
     "course-schedule-iv"
    ]
   }
  ],
  "guide": {
   "choose": [
    {
     "if": "A grid of land, water or walls and you count or measure touching regions",
     "then": "Grid flood fill"
    },
    {
     "if": "Pairs of linked nodes and you must count arrows, copy, colour or check the whole graph",
     "then": "Walking a general graph"
    },
    {
     "if": "Fewest moves from one start to a goal and every move costs the same",
     "then": "Fewest steps with BFS"
    },
    {
     "if": "Something spreads from many cells at once, or each cell needs its nearest of several sources",
     "then": "BFS from many starts"
    },
    {
     "if": "Tasks with prerequisites and you need a valid order or must spot a loop",
     "then": "Ordering with prerequisites"
    },
    {
     "if": "Links arrive one at a time and you track which nodes share a group",
     "then": "Merging groups with union-find"
    },
    {
     "if": "Many questions asking whether a leads to b, directly or through others, on a small graph",
     "then": "Reachability table"
    }
   ],
   "templates": [
    {
     "name": "Grid BFS with distances",
     "use": "Spread from one or many start cells. It gives fewest steps, and also works as a flood fill.",
     "java": [
      "int gridBfs(int[][] grid, int sr, int sc) {",
      "    int rows = grid.length, cols = grid[0].length;",
      "    int[] d = {0, 1, 0, -1, 0}; // four directions",
      "    int[][] dist = new int[rows][cols];",
      "    for (int[] row : dist) Arrays.fill(row, -1);",
      "    Deque<int[]> queue = new ArrayDeque<>();",
      "    queue.add(new int[]{sr, sc}); // add every start",
      "    dist[sr][sc] = 0;",
      "    while (!queue.isEmpty()) {",
      "        int[] cur = queue.poll();",
      "        // if cur is the goal, return its dist",
      "        for (int k = 0; k < 4; k++) {",
      "            int r = cur[0] + d[k], c = cur[1] + d[k + 1];",
      "            if (r < 0 || c < 0 || r == rows) continue;",
      "            if (c == cols || dist[r][c] != -1) continue;",
      "            // skip blocked cells: test grid[r][c] here",
      "            dist[r][c] = dist[cur[0]][cur[1]] + 1;",
      "            queue.add(new int[]{r, c});",
      "        }",
      "    }",
      "    return -1; // goal never reached",
      "}"
     ],
     "cost": "O(rows * cols) time, O(rows * cols) space",
     "python": [
      "from collections import deque",
      "",
      "def grid_bfs(grid: list[list[int]], sr: int, sc: int) -> int:",
      "    rows, cols = len(grid), len(grid[0])",
      "    d = [0, 1, 0, -1, 0]  # four directions",
      "    dist = [[-1] * cols for _ in range(rows)]",
      "    queue = deque()",
      "    queue.append((sr, sc))  # add every start",
      "    dist[sr][sc] = 0",
      "    while queue:",
      "        cur = queue.popleft()",
      "        # if cur is the goal, return its dist",
      "        for k in range(4):",
      "            r, c = cur[0] + d[k], cur[1] + d[k + 1]",
      "            if r < 0 or c < 0 or r == rows:",
      "                continue",
      "            if c == cols or dist[r][c] != -1:",
      "                continue",
      "            # skip blocked cells: test grid[r][c] here",
      "            dist[r][c] = dist[cur[0]][cur[1]] + 1",
      "            queue.append((r, c))",
      "    return -1  # goal never reached"
     ]
    },
    {
     "name": "Topological order (Kahn)",
     "use": "Edges mean a must come before b and you need a valid order or a cycle check.",
     "java": [
      "int[] topoOrder(int n, int[][] edges) {",
      "    List<List<Integer>> adj = new ArrayList<>();",
      "    for (int i = 0; i < n; i++)",
      "        adj.add(new ArrayList<>());",
      "    int[] waiting = new int[n]; // unmet prerequisites",
      "    for (int[] e : edges) { // e[0] comes before e[1]",
      "        adj.get(e[0]).add(e[1]);",
      "        waiting[e[1]]++;",
      "    }",
      "    Deque<Integer> queue = new ArrayDeque<>();",
      "    for (int i = 0; i < n; i++)",
      "        if (waiting[i] == 0) queue.add(i);",
      "    int[] order = new int[n];",
      "    int placed = 0;",
      "    while (!queue.isEmpty()) {",
      "        int node = queue.poll();",
      "        order[placed++] = node; // problem logic here",
      "        for (int next : adj.get(node))",
      "            if (--waiting[next] == 0) queue.add(next);",
      "    }",
      "    return placed == n ? order : new int[0]; // cycle",
      "}"
     ],
     "cost": "O(nodes + edges) time, O(nodes + edges) space",
     "python": [
      "from collections import deque",
      "",
      "def topo_order(n: int, edges: list[list[int]]) -> list[int]:",
      "    adj = [[] for _ in range(n)]",
      "    waiting = [0] * n  # unmet prerequisites",
      "    for e in edges:  # e[0] comes before e[1]",
      "        adj[e[0]].append(e[1])",
      "        waiting[e[1]] += 1",
      "    queue = deque()",
      "    for i in range(n):",
      "        if waiting[i] == 0:",
      "            queue.append(i)",
      "    order = []",
      "    while queue:",
      "        node = queue.popleft()",
      "        order.append(node)  # problem logic here",
      "        for nxt in adj[node]:",
      "            waiting[nxt] -= 1",
      "            if waiting[nxt] == 0:",
      "                queue.append(nxt)",
      "    return order if len(order) == n else []  # cycle"
     ]
    },
    {
     "name": "Union-find groups",
     "use": "You only need to know which nodes end up in the same group, not the path between them.",
     "java": [
      "int countGroups(int n, int[][] edges) {",
      "    int[] lead = new int[n];",
      "    for (int i = 0; i < n; i++) lead[i] = i;",
      "    int groups = n;",
      "    for (int[] e : edges) {",
      "        int a = find(lead, e[0]);",
      "        int b = find(lead, e[1]);",
      "        if (a == b) continue; // edge closes a loop",
      "        lead[a] = b; // merge the two groups",
      "        groups--;",
      "        // problem-specific work per merge goes here",
      "    }",
      "    return groups;",
      "}",
      "",
      "int find(int[] lead, int x) {",
      "    while (lead[x] != x) {",
      "        lead[x] = lead[lead[x]]; // shorten path",
      "        x = lead[x];",
      "    }",
      "    return x;",
      "}"
     ],
     "cost": "Almost O(nodes + edges) time, O(nodes) space",
     "python": [
      "def count_groups(n: int, edges: list[list[int]]) -> int:",
      "    lead = list(range(n))",
      "    groups = n",
      "    for e in edges:",
      "        a = find(lead, e[0])",
      "        b = find(lead, e[1])",
      "        if a == b:",
      "            continue  # edge closes a loop",
      "        lead[a] = b  # merge the two groups",
      "        groups -= 1",
      "        # problem-specific work per merge goes here",
      "    return groups",
      "",
      "def find(lead: list[int], x: int) -> int:",
      "    while lead[x] != x:",
      "        lead[x] = lead[lead[x]]  # shorten path",
      "        x = lead[x]",
      "    return x"
     ]
    }
   ],
   "mistakes": [
    {
     "slip": "Marking a cell as visited when it leaves the queue, not when it enters",
     "fix": "Mark it the moment you add it. Otherwise the same cell is queued many times."
    },
    {
     "slip": "Using plain BFS when edges have different costs",
     "fix": "BFS counts edges only. With costs, use Dijkstra from Advanced Graphs."
    },
    {
     "slip": "Forgetting that an undirected edge must be stored in both neighbour lists",
     "fix": "Add b to the list of a and a to the list of b, then skip the parent when walking."
    },
    {
     "slip": "Starting the walk from node 0 only when the graph may be in pieces",
     "fix": "Loop over every node and start a new walk from each one not yet visited."
    },
    {
     "slip": {
      "Java": "Deep recursion on a huge grid causes a stack overflow",
      "Python": "Deep recursion on a huge grid raises RecursionError (the limit is about 1000 calls)"
     },
     "fix": {
      "Java": "Switch the flood fill to a queue or an explicit stack when the grid can be very large.",
      "Python": "Switch the flood fill to a deque or an explicit stack when the grid can be very large."
     }
    }
   ],
   "tips": [
    "Say out loud what a node is and what an edge is before coding. Many graph problems hide both.",
    "For fewest steps from many sources, put all sources in the queue first and run one BFS.",
    "State the cost as O(nodes + edges), or O(rows * cols) for a grid, and explain the visited set."
   ],
   "related": [
    {
     "topic": "Advanced Graphs",
     "why": "The next step when edges have costs or you need a cheapest route"
    },
    {
     "topic": "Trees",
     "why": "A tree is a graph with no loops, so the same walks apply"
    },
    {
     "topic": "Backtracking",
     "why": "Also a depth-first walk, but it undoes each choice on the way back"
    }
   ]
  }
 },
 "Greedy": {
  "blurb": "Make the choice that looks best right now and never go back on it. It works when a simple local rule can be shown to always lead to the best overall answer.",
  "analogy": "Like giving change with the biggest coins first: each step takes the best option available and you never undo it.",
  "signals": [
   "Asks for a minimum or maximum and one pass or one sort seems enough",
   "Sorting by start, end or size makes the next choice obvious",
   "You can track one running value such as farthest reach or current sum",
   "A choice made now never needs to be changed later",
   "Input is too large for trying every option"
  ],
  "avoid": [
   "An early choice can block a better later one, as in coin change with odd coins: use DP",
   "All valid answers must be listed, not just the best one: use backtracking"
  ],
  "groups": [
   {
    "name": "Take the obvious best",
    "note": "At each step one option is clearly safest, so take it and move on, with no sorting needed.",
    "ids": [
     "lemonade-change",
     "merge-triplets-to-form-target-triplet",
     "dota2-senate"
    ]
   },
   {
    "name": "Sort then sweep",
    "note": "Sort first so the smallest or earliest item is always the forced next choice.",
    "ids": [
     "assign-cookies",
     "minimum-number-of-arrows-to-burst-balloons",
     "hand-of-straights",
     "divide-array-in-sets-of-k-consecutive-numbers",
     "queue-reconstruction-by-height"
    ]
   },
   {
    "name": "Farthest reach",
    "note": "Track the farthest index you can get to and extend it as you scan left to right.",
    "ids": [
     "jump-game",
     "jump-game-ii",
     "partition-labels",
     "jump-game-vii"
    ]
   },
   {
    "name": "Running value with reset",
    "note": "Carry one running total through the array and restart it when it stops helping.",
    "ids": [
     "maximum-subarray",
     "maximum-sum-circular-subarray",
     "gas-station"
    ]
   },
   {
    "name": "Up and down neighbours",
    "note": "Compare each number with the one next to it and decide from whether that step goes up, down or stays flat.",
    "ids": [
     "longest-turbulent-subarray",
     "wiggle-subsequence",
     "candy"
    ]
   },
   {
    "name": "Bracket balance counting",
    "note": "Keep a count of open brackets instead of a stack, and watch when it would go below zero.",
    "ids": [
     "minimum-add-to-make-parentheses-valid",
     "valid-parenthesis-string"
    ]
   },
   {
    "name": "Smallest result by stack",
    "note": "Pop a bigger earlier character when a smaller one arrives and the bigger one is safe to drop.",
    "ids": [
     "remove-k-digits",
     "remove-duplicate-letters"
    ]
   }
  ],
  "guide": {
   "choose": [
    {
     "if": "At every step one option is clearly the safest and cannot hurt later steps",
     "then": "Take the obvious best"
    },
    {
     "if": "The smallest or earliest item must be handled first, so order matters",
     "then": "Sort then sweep"
    },
    {
     "if": "Asks if you can reach the end, or the fewest jumps or pieces to cover it",
     "then": "Farthest reach"
    },
    {
     "if": "Best subarray or start point, where a running total is dropped once it hurts",
     "then": "Running value with reset"
    },
    {
     "if": "Numbers must go up and down in turn, or each item must beat its lower neighbours",
     "then": "Up and down neighbours"
    },
    {
     "if": "Checks or repairs a bracket string, possibly with wildcard characters",
     "then": "Bracket balance counting"
    },
    {
     "if": "Remove characters to get the smallest result while keeping the order",
     "then": "Smallest result by stack"
    }
   ],
   "templates": [
    {
     "name": "Sort by end, sweep",
     "use": "Group or select ranges: the one that ends earliest leaves the most room for the rest.",
     "java": [
      "int countGroups(int[][] iv) {",
      "    if (iv.length == 0) return 0;",
      "    Arrays.sort(iv,",
      "        (a, b) -> Integer.compare(a[1], b[1]));",
      "    int count = 1;",
      "    int end = iv[0][1];          // end of current group",
      "    for (int[] x : iv) {",
      "        // problem-specific: when does x need a new group?",
      "        if (x[0] > end) {",
      "            count++;",
      "            end = x[1];",
      "        }",
      "    }",
      "    return count;",
      "}"
     ],
     "cost": "O(n log n) time, O(1) extra space",
     "python": [
      "def count_groups(iv: list[list[int]]) -> int:",
      "    if len(iv) == 0:",
      "        return 0",
      "    iv.sort(key=lambda a: a[1])",
      "    count = 1",
      "    end = iv[0][1]               # end of current group",
      "    for x in iv:",
      "        # problem-specific: when does x need a new group?",
      "        if x[0] > end:",
      "            count += 1",
      "            end = x[1]",
      "    return count"
     ]
    },
    {
     "name": "Farthest reach scan",
     "use": "Scan left to right, keep the farthest index reachable, and count a step when the current one runs out.",
     "java": [
      "int minJumps(int[] nums) {",
      "    int jumps = 0, end = 0, far = 0;",
      "    for (int i = 0; i < nums.length - 1; i++) {",
      "        // problem-specific: how far index i can reach",
      "        far = Math.max(far, i + nums[i]);",
      "        if (far <= i) return -1;     // stuck here",
      "        if (i == end) {              // jump is used up",
      "            jumps++;",
      "            end = far;",
      "        }",
      "    }",
      "    return jumps;",
      "}"
     ],
     "cost": "O(n) time, O(1) space",
     "python": [
      "def min_jumps(nums: list[int]) -> int:",
      "    jumps, end, far = 0, 0, 0",
      "    for i in range(len(nums) - 1):",
      "        # problem-specific: how far index i can reach",
      "        far = max(far, i + nums[i])",
      "        if far <= i:",
      "            return -1                # stuck here",
      "        if i == end:                 # jump is used up",
      "            jumps += 1",
      "            end = far",
      "    return jumps"
     ]
    },
    {
     "name": "Running value, reset",
     "use": "Carry one running number and restart it as soon as keeping it can only make the answer worse.",
     "java": [
      "int bestRun(int[] nums) {",
      "    int best = nums[0];",
      "    int cur = 0;",
      "    for (int x : nums) {",
      "        cur += x;                    // extend the run",
      "        best = Math.max(best, cur);",
      "        // problem-specific: when is the run not worth it?",
      "        if (cur < 0) {",
      "            cur = 0;                 // start fresh",
      "        }",
      "    }",
      "    return best;",
      "}"
     ],
     "cost": "O(n) time, O(1) space",
     "python": [
      "def best_run(nums: list[int]) -> int:",
      "    best = nums[0]",
      "    cur = 0",
      "    for x in nums:",
      "        cur += x                     # extend the run",
      "        best = max(best, cur)",
      "        # problem-specific: when is the run not worth it?",
      "        if cur < 0:",
      "            cur = 0                  # start fresh",
      "    return best"
     ]
    }
   ],
   "mistakes": [
    {
     "slip": "Using greedy where an early choice can block a better later one",
     "fix": "Test the rule on a small tricky input. If it fails, as in coin change with coins 1, 3, 4, use DP."
    },
    {
     "slip": "Sorting ranges by start when the rule needs them sorted by end",
     "fix": "To fit the most ranges or use the fewest arrows, sort by end so the earliest finisher goes first."
    },
    {
     "slip": "Starting the best value at 0 when every number can be negative",
     "fix": "Start best at the first element, and update best before you reset the running value."
    },
    {
     "slip": "Looping to the last index in jump counting and adding one extra jump",
     "fix": "Stop the loop at length - 2. Standing on the last index needs no further jump."
    },
    {
     "slip": "Popping from the stack without checking the popped item can still be dropped",
     "fix": "Pop only while removals remain, or while the same character appears again later."
    }
   ],
   "tips": [
    "State the greedy rule in one sentence, then say why it is safe: any best answer can be changed to use it.",
    "Try the rule on two or three small inputs before coding. A failing case is a quick sign to switch to DP.",
    "If you cannot justify the rule, say so and offer DP as the safe fallback. Interviewers value that honesty."
   ],
   "related": [
    {
     "topic": "Intervals",
     "why": "Many interval problems are solved by sorting and one greedy pass."
    },
    {
     "topic": "1-D DP",
     "why": "When the greedy rule fails on some input, DP tries every choice safely."
    },
    {
     "topic": "Stack",
     "why": "Smallest-result problems keep a stack that only grows in order (a monotonic stack)."
    }
   ]
  }
 },
 "Heap / Priority Queue": {
  "blurb": "A heap is a collection that always hands back its smallest (or largest) item quickly, even while items keep being added and removed.",
  "analogy": "A hospital emergency room: whoever is most urgent is seen next, no matter when they arrived.",
  "signals": [
   "Asks for the k largest, smallest or closest items",
   "You repeatedly need the current best item while the set keeps changing",
   "Numbers arrive one at a time and you must answer after each",
   "Tasks become available over time and you pick the best available one",
   "Several sorted lists must be merged"
  ],
  "avoid": [
   "The data is fixed and you need the best item once: one pass or one sort is enough",
   "You need to find or remove arbitrary items, not the top: use a map or sorted set"
  ],
  "groups": [
   {
    "name": "Keep the best k",
    "note": "Cap the heap at k items and throw out the worst, so the top is the kth best.",
    "ids": [
     "kth-largest-element-in-a-stream",
     "kth-largest",
     "k-closest-points-to-origin"
    ]
   },
   {
    "name": "Always take the biggest",
    "note": "Pop the largest item, use it, push back what is left, and repeat until done.",
    "ids": [
     "last-stone-weight",
     "reorganize-string",
     "longest-happy-string",
     "task-scheduler"
    ]
   },
   {
    "name": "Heap of what is available",
    "note": "Items unlock by time or cost; a heap holds the unlocked ones so the best is on top.",
    "ids": [
     "single-threaded-cpu",
     "ipo"
    ]
   },
   {
    "name": "Merge sorted lists",
    "note": "The heap holds one candidate from each sorted list; take the top and push the next item from the same list.",
    "ids": [
     "design-twitter"
    ]
   },
   {
    "name": "Two heaps around the middle",
    "note": "A max-heap keeps the lower half and a min-heap the upper half, so the middle is always on a top.",
    "ids": [
     "find-median-from-data-stream"
    ]
   }
  ],
  "guide": {
   "choose": [
    {
     "if": "Asks for the kth largest, the k closest or the top k items",
     "then": "Keep the best k"
    },
    {
     "if": "Repeatedly use up the largest item and put the leftover back",
     "then": "Always take the biggest"
    },
    {
     "if": "Items unlock by time or cost and you pick the best one open now",
     "then": "Heap of what is available"
    },
    {
     "if": "Needs the next item across several lists that are each already in order",
     "then": "Merge sorted lists"
    },
    {
     "if": "Needs the median, or the middle value, after every new number",
     "then": "Two heaps around the middle"
    }
   ],
   "templates": [
    {
     "name": "Size k heap",
     "use": "Find the kth largest or the k best items without sorting everything.",
     "java": [
      "int kthLargest(int[] nums, int k) {",
      "    // min-heap: the smallest of the kept items is on top",
      "    PriorityQueue<Integer> heap = new PriorityQueue<>();",
      "    for (int x : nums) {",
      "        heap.offer(x);           // add the new item",
      "        if (heap.size() > k) {",
      "            heap.poll();         // drop the worst one",
      "        }",
      "    }",
      "    // problem-specific: read the top or drain the heap",
      "    return heap.peek();          // kth largest",
      "}"
     ],
     "cost": "O(n log k) time, O(k) space",
     "python": [
      "import heapq",
      "",
      "def kth_largest(nums: list[int], k: int) -> int:",
      "    # min-heap: the smallest of the kept items is on top",
      "    heap = []",
      "    for x in nums:",
      "        heapq.heappush(heap, x)  # add the new item",
      "        if len(heap) > k:",
      "            heapq.heappop(heap)  # drop the worst one",
      "    # problem-specific: read the top or drain the heap",
      "    return heap[0]               # kth largest"
     ]
    },
    {
     "name": "Take biggest, push back",
     "use": "Each round uses the largest items and may return a smaller leftover to the heap.",
     "java": [
      "int reduce(int[] nums) {",
      "    PriorityQueue<Integer> heap =",
      "        new PriorityQueue<>(Collections.reverseOrder());",
      "    for (int x : nums) heap.offer(x);",
      "    while (heap.size() > 1) {",
      "        int a = heap.poll();     // biggest",
      "        int b = heap.poll();     // second biggest",
      "        // problem-specific: how one round uses a and b",
      "        int left = a - b;",
      "        if (left > 0) heap.offer(left);",
      "    }",
      "    return heap.isEmpty() ? 0 : heap.peek();",
      "}"
     ],
     "cost": "O(n log n) time, O(n) space",
     "python": [
      "import heapq",
      "",
      "def reduce(nums: list[int]) -> int:",
      "    # heapq is a min-heap: store negatives to get a max-heap",
      "    heap = [-x for x in nums]",
      "    heapq.heapify(heap)",
      "    while len(heap) > 1:",
      "        a = -heapq.heappop(heap)     # biggest",
      "        b = -heapq.heappop(heap)     # second biggest",
      "        # problem-specific: how one round uses a and b",
      "        left = a - b",
      "        if left > 0:",
      "            heapq.heappush(heap, -left)",
      "    return -heap[0] if heap else 0"
     ]
    },
    {
     "name": "Sort, heap of available",
     "use": "Items become available in order of time or cost and you take the best available one each round.",
     "java": [
      "int pickBest(int[][] items, int rounds) {",
      "    // items[i] = {unlockTime, value}",
      "    Arrays.sort(items,",
      "        (a, b) -> Integer.compare(a[0], b[0]));",
      "    PriorityQueue<Integer> ready =",
      "        new PriorityQueue<>(Collections.reverseOrder());",
      "    int i = 0, now = 0, total = 0;",
      "    while (rounds-- > 0) {",
      "        while (i < items.length && items[i][0] <= now) {",
      "            ready.offer(items[i][1]);   // now available",
      "            i++;",
      "        }",
      "        if (ready.isEmpty()) break;",
      "        total += ready.poll();   // take the best one",
      "        now++;   // problem-specific: how time moves on",
      "    }",
      "    return total;",
      "}"
     ],
     "cost": "O(n log n) time, O(n) space",
     "python": [
      "import heapq",
      "",
      "def pick_best(items: list[list[int]], rounds: int) -> int:",
      "    # items[i] = [unlock_time, value]",
      "    items.sort(key=lambda item: item[0])",
      "    # heapq is a min-heap: store negatives to get a max-heap",
      "    ready = []",
      "    i, now, total = 0, 0, 0",
      "    for _ in range(rounds):",
      "        while i < len(items) and items[i][0] <= now:",
      "            heapq.heappush(ready, -items[i][1])   # now available",
      "            i += 1",
      "        if not ready:",
      "            break",
      "        total += -heapq.heappop(ready)   # take the best one",
      "        now += 1   # problem-specific: how time moves on",
      "    return total"
     ]
    }
   ],
   "mistakes": [
    {
     "slip": "Using a max-heap to find the kth largest item",
     "fix": "Use a min-heap capped at k items. Its top is the kth largest and the worst one is cheap to drop."
    },
    {
     "slip": {
      "Java": "Writing the comparator as a - b, which overflows for large values",
      "Python": "Pushing objects that cannot be compared, so a tie on the priority crashes with TypeError"
     },
     "fix": {
      "Java": "Use Integer.compare(a, b), or Long.compare when the values are long.",
      "Python": "Push tuples such as (priority, counter, item). The counter breaks ties before Python ever compares the items."
     }
    },
    {
     "slip": {
      "Java": "Forgetting that Java's PriorityQueue is a min-heap by default",
      "Python": "Forgetting that heapq is always a min-heap"
     },
     "fix": {
      "Java": "Pass Collections.reverseOrder() or a reversed comparator when you need the largest on top.",
      "Python": "Push the negated value (or a tuple that starts with it) when you need the largest on top, and negate again when you pop."
     }
    },
    {
     "slip": {
      "Java": "Calling peek or poll on an empty heap",
      "Python": "Reading heap[0] or calling heappop on an empty heap"
     },
     "fix": {
      "Java": "Check isEmpty first. peek and poll return null on an empty heap, which crashes when unboxed to int.",
      "Python": "Check that the list is not empty first (if heap:). Both raise IndexError on an empty heap."
     }
    },
    {
     "slip": {
      "Java": "Removing an arbitrary item with remove(x), which scans the whole heap",
      "Python": "Removing an arbitrary item with heap.remove(x), which scans the whole list and breaks the heap order"
     },
     "fix": {
      "Java": "Mark items as stale and skip them when they reach the top, or use a TreeMap.",
      "Python": "Mark items as stale and skip them when they reach the top (lazy deletion)."
     }
    }
   ],
   "tips": [
    "Say out loud which item sits on top of the heap and why. That one sentence shows you chose min or max on purpose.",
    "State the cost as O(n log k), not O(n log n), when the heap is capped at k. Interviewers listen for it.",
    "For a median, keep a max-heap of the lower half and a min-heap of the upper half, sizes at most one apart."
   ],
   "related": [
    {
     "topic": "Intervals",
     "why": "Meeting room problems keep the end times of running meetings in a min-heap."
    },
    {
     "topic": "Greedy",
     "why": "A heap is how a greedy rule finds its best current option quickly."
    },
    {
     "topic": "Advanced Graphs",
     "why": "Dijkstra's shortest path pops the closest unvisited node from a heap."
    }
   ]
  }
 },
 "Intervals": {
  "blurb": "An interval is a range with a start and an end, like a meeting. These problems ask how ranges overlap, and sorting them first usually makes the answer easy to see.",
  "analogy": "Looking at a day's calendar: once the meetings are in time order, clashes and free gaps are easy to spot.",
  "signals": [
   "The input is a list of [start, end] pairs",
   "Asks to merge, insert or remove overlapping ranges",
   "Asks how many things happen at the same time",
   "Asks for free time or gaps between busy ranges",
   "Bookings arrive one by one and may be refused"
  ],
  "avoid": [
   "The ranges are index ranges of one array with sums: use prefix sums",
   "Order of the input must be kept and no overlap is asked: sorting adds nothing"
  ],
  "groups": [
   {
    "name": "Sort, then compare neighbours",
    "note": "After sorting, each interval only needs to be checked against the last one kept.",
    "ids": [
     "meeting-rooms",
     "merge-intervals",
     "insert-interval",
     "non-overlapping-intervals",
     "employee-free-time"
    ]
   },
   {
    "name": "Booking with overlap checks",
    "note": "Two ranges clash when each starts before the other ends; test a new booking against stored ones.",
    "ids": [
     "my-calendar-i",
     "my-calendar-ii"
    ]
   },
   {
    "name": "Counting overlaps by sweep",
    "note": "Treat each start as +1 and each end as -1, then walk them in time order to find the peak.",
    "ids": [
     "car-pooling",
     "meeting-rooms-ii",
     "my-calendar-iii"
    ]
   },
   {
    "name": "Intervals with a heap",
    "note": "Walk in time order while a heap holds the intervals in play, best one on top.",
    "ids": [
     "minimum-interval-to-include-each-query",
     "meeting-rooms-iii"
    ]
   }
  ],
  "guide": {
   "choose": [
    {
     "if": "Merge, insert or remove overlapping ranges, or find the gaps between them",
     "then": "Sort, then compare neighbours"
    },
    {
     "if": "Bookings arrive one at a time and a clashing one must be refused",
     "then": "Booking with overlap checks"
    },
    {
     "if": "Asks for the largest number of ranges active at the same moment, or whether a running total of them ever passes a limit",
     "then": "Counting overlaps by sweep"
    },
    {
     "if": "Must know which room or range is the best one free at each point in time",
     "then": "Intervals with a heap"
    }
   ],
   "templates": [
    {
     "name": "Sort and merge",
     "use": "Sort by start, then compare each interval only with the last one you kept.",
     "java": [
      "int[][] merge(int[][] iv) {",
      "    Arrays.sort(iv,",
      "        (a, b) -> Integer.compare(a[0], b[0]));",
      "    List<int[]> out = new ArrayList<>();",
      "    for (int[] cur : iv) {",
      "        int n = out.size();",
      "        if (n > 0 && cur[0] <= out.get(n - 1)[1]) {",
      "            // overlap: problem-specific, here we merge",
      "            int[] last = out.get(n - 1);",
      "            last[1] = Math.max(last[1], cur[1]);",
      "        } else {",
      "            out.add(new int[] {cur[0], cur[1]});",
      "        }",
      "    }",
      "    return out.toArray(new int[0][]);",
      "}"
     ],
     "cost": "O(n log n) time, O(n) space",
     "python": [
      "def merge(iv: list[list[int]]) -> list[list[int]]:",
      "    iv.sort(key=lambda x: x[0])",
      "    out = []",
      "    for cur in iv:",
      "        if out and cur[0] <= out[-1][1]:",
      "            # overlap: problem-specific, here we merge",
      "            last = out[-1]",
      "            last[1] = max(last[1], cur[1])",
      "        else:",
      "            out.append([cur[0], cur[1]])",
      "    return out"
     ]
    },
    {
     "name": "Sweep with +1 and -1",
     "use": "Count how many ranges are open at once by adding 1 at each start and subtracting 1 at each end.",
     "java": [
      "int maxOverlap(int[][] iv) {",
      "    // time -> change in the number of open ranges",
      "    TreeMap<Integer, Integer> delta = new TreeMap<>();",
      "    for (int[] x : iv) {",
      "        delta.merge(x[0], 1, Integer::sum);    // start",
      "        delta.merge(x[1], -1, Integer::sum);   // end",
      "    }",
      "    int cur = 0, best = 0;",
      "    for (int d : delta.values()) {   // in time order",
      "        cur += d;                    // open right now",
      "        // problem-specific: use cur, here keep the peak",
      "        best = Math.max(best, cur);",
      "    }",
      "    return best;",
      "}"
     ],
     "cost": "O(n log n) time, O(n) space",
     "python": [
      "from collections import defaultdict",
      "",
      "def max_overlap(iv: list[list[int]]) -> int:",
      "    # time -> change in the number of open ranges",
      "    delta = defaultdict(int)",
      "    for x in iv:",
      "        delta[x[0]] += 1    # start",
      "        delta[x[1]] -= 1    # end",
      "    cur, best = 0, 0",
      "    for time in sorted(delta):   # in time order",
      "        cur += delta[time]       # open right now",
      "        # problem-specific: use cur, here keep the peak",
      "        best = max(best, cur)",
      "    return best"
     ]
    },
    {
     "name": "Min-heap of end times",
     "use": "Walk intervals by start time while a heap tells you which running one finishes first.",
     "java": [
      "int roomsNeeded(int[][] iv) {",
      "    Arrays.sort(iv,",
      "        (a, b) -> Integer.compare(a[0], b[0]));",
      "    PriorityQueue<Integer> ends = new PriorityQueue<>();",
      "    int best = 0;",
      "    for (int[] x : iv) {",
      "        // release everything that ended by this start",
      "        while (!ends.isEmpty() && ends.peek() <= x[0]) {",
      "            ends.poll();",
      "        }",
      "        ends.offer(x[1]);            // x is now running",
      "        // problem-specific: use the heap, here its size",
      "        best = Math.max(best, ends.size());",
      "    }",
      "    return best;",
      "}"
     ],
     "cost": "O(n log n) time, O(n) space",
     "python": [
      "import heapq",
      "",
      "def rooms_needed(iv: list[list[int]]) -> int:",
      "    iv.sort(key=lambda x: x[0])",
      "    ends = []   # min-heap of end times",
      "    best = 0",
      "    for x in iv:",
      "        # release everything that ended by this start",
      "        while ends and ends[0] <= x[0]:",
      "            heapq.heappop(ends)",
      "        heapq.heappush(ends, x[1])   # x is now running",
      "        # problem-specific: use the heap, here its size",
      "        best = max(best, len(ends))",
      "    return best"
     ]
    }
   ],
   "mistakes": [
    {
     "slip": "Not sorting first, then comparing ranges that are not neighbours in time",
     "fix": "Sort by start for merging and sweeping. Sort by end when choosing the most ranges that do not clash."
    },
    {
     "slip": "Using the wrong comparison when two ranges only touch, such as [1,2] and [2,3]",
     "fix": "Ask whether touching counts as overlap. Merge Intervals says yes, meeting problems usually say no."
    },
    {
     "slip": "Setting the merged end to the new end instead of the larger of the two",
     "fix": {
      "Java": "Use Math.max(last end, new end). A short range can sit fully inside a longer one.",
      "Python": "Use max(last end, new end). A short range can sit fully inside a longer one."
     }
    },
    {
     "slip": "Writing a long overlap test with many cases",
     "fix": "Two ranges overlap exactly when each one starts before the other ends. One line covers every case."
    },
    {
     "slip": "In a sweep, handling a start before an end that falls at the same time",
     "fix": "Process ends first when touching is allowed, or add both changes into one map entry per time."
    }
   ],
   "tips": [
    "Draw the ranges as bars on a time line before coding. The cases become clear in a few seconds.",
    "Ask early if the input is sorted and if touching ends count as overlap. Both change the code.",
    "Name the sort key and why. By start to merge, by end to keep as many ranges as possible."
   ],
   "related": [
    {
     "topic": "Heap / Priority Queue",
     "why": "A min-heap of end times tracks which running interval finishes first."
    },
    {
     "topic": "Greedy",
     "why": "Sorting by end time and keeping the earliest finisher is a classic greedy rule."
    },
    {
     "topic": "Segment Trees",
     "why": "Many range updates and queries on bookings are faster with a segment tree."
    }
   ]
  }
 },
 "Linked List": {
  "blurb": "A linked list is a chain of nodes where each node only knows the next one. You solve problems by walking the chain and changing where the links point.",
  "analogy": "A treasure hunt: each clue only tells you where the next clue is, so you must follow them one by one.",
  "signals": [
   "The input is given as a head node with next pointers",
   "You must reorder or reverse nodes without extra space",
   "Find the middle, the nth from the end, or a loop in one pass",
   "Merge sorted chains into one sorted chain",
   "A cache needs fast lookup plus fast move-to-front and removal"
  ],
  "avoid": [
   "You need to jump straight to position i many times: use an array",
   "You need the items sorted or searched quickly: a list walk is too slow"
  ],
  "groups": [
   {
    "name": "Slow and fast pointers",
    "note": "Two pointers walk at different speeds or a fixed gap apart, so one pass finds the spot.",
    "ids": [
     "middle-of-the-linked-list",
     "linked-list-cycle",
     "remove-nth-node-from-end-of-list",
     "linked-list-cycle-ii",
     "find-the-duplicate-number"
    ]
   },
   {
    "name": "Reversing links in place",
    "note": "Flip the next pointers one node at a time while remembering the node before and after.",
    "ids": [
     "reverse-linked-list",
     "reverse-linked-list-ii",
     "reorder-list",
     "reverse-nodes-in-k-group"
    ]
   },
   {
    "name": "Building with a dummy head",
    "note": "Start a new chain from a placeholder node and attach the right next node each step.",
    "ids": [
     "merge-two-sorted-lists",
     "add-two-numbers",
     "merge-k-sorted-lists"
    ]
   },
   {
    "name": "Linked list plus hash map",
    "note": "A hash map finds any node in one step, and the links keep the order or shape between nodes.",
    "ids": [
     "copy-list-with-random-pointer",
     "lru-cache",
     "lfu-cache"
    ]
   }
  ],
  "guide": {
   "choose": [
    {
     "if": "Find the middle, the nth node from the end, or whether the chain loops back",
     "then": "Slow and fast pointers"
    },
    {
     "if": "Reverse the whole list, a part of it, or groups of k nodes without extra space",
     "then": "Reversing links in place"
    },
    {
     "if": "Merge or add lists and return a new chain built node by node",
     "then": "Building with a dummy head"
    },
    {
     "if": "Design a cache, or copy nodes with extra pointers, where finding any node must take one step",
     "then": "Linked list plus hash map"
    }
   ],
   "templates": [
    {
     "name": "Slow and fast walk",
     "use": "One pointer moves one step and the other two, to find the middle or detect a loop.",
     "java": [
      "ListNode middle(ListNode head) {",
      "    ListNode slow = head, fast = head;",
      "    while (fast != null && fast.next != null) {",
      "        slow = slow.next;",
      "        fast = fast.next.next;",
      "        // loop check goes here: if (slow == fast) ...",
      "    }",
      "    return slow; // middle, second one if length is even",
      "}"
     ],
     "cost": "O(n) time, O(1) space",
     "python": [
      "def middle(head: ListNode | None) -> ListNode | None:",
      "    slow, fast = head, head",
      "    while fast is not None and fast.next is not None:",
      "        slow = slow.next",
      "        fast = fast.next.next",
      "        # loop check goes here: if slow is fast: ...",
      "    return slow  # middle, second one if length is even"
     ]
    },
    {
     "name": "Reverse in place",
     "use": "Flip every next pointer in a list or a part of it, keeping three pointers.",
     "java": [
      "ListNode reverse(ListNode head) {",
      "    ListNode prev = null, cur = head;",
      "    while (cur != null) { // or stop after k nodes",
      "        ListNode next = cur.next; // save it first",
      "        cur.next = prev;          // flip the link",
      "        prev = cur;",
      "        cur = next;",
      "    }",
      "    return prev; // prev is the new head",
      "}"
     ],
     "cost": "O(n) time, O(1) space",
     "python": [
      "def reverse(head: ListNode | None) -> ListNode | None:",
      "    prev, cur = None, head",
      "    while cur is not None:  # or stop after k nodes",
      "        nxt = cur.next   # save it first",
      "        cur.next = prev  # flip the link",
      "        prev = cur",
      "        cur = nxt",
      "    return prev  # prev is the new head"
     ]
    },
    {
     "name": "Dummy head build",
     "use": "Build a result chain from one or more lists, so the first node needs no special case.",
     "java": [
      "ListNode build(ListNode a, ListNode b) {",
      "    ListNode dummy = new ListNode(0); // placeholder",
      "    ListNode tail = dummy;",
      "    while (a != null && b != null) {",
      "        // problem rule: choose which node comes next",
      "        if (a.val <= b.val) {",
      "            tail.next = a;",
      "            a = a.next;",
      "        } else {",
      "            tail.next = b;",
      "            b = b.next;",
      "        }",
      "        tail = tail.next;",
      "    }",
      "    tail.next = (a != null) ? a : b; // attach the rest",
      "    return dummy.next;",
      "}"
     ],
     "cost": "O(n + m) time, O(1) space",
     "python": [
      "def build(a: ListNode | None, b: ListNode | None) -> ListNode | None:",
      "    dummy = ListNode(0)  # placeholder",
      "    tail = dummy",
      "    while a is not None and b is not None:",
      "        # problem rule: choose which node comes next",
      "        if a.val <= b.val:",
      "            tail.next = a",
      "            a = a.next",
      "        else:",
      "            tail.next = b",
      "            b = b.next",
      "        tail = tail.next",
      "    tail.next = a if a is not None else b  # attach the rest",
      "    return dummy.next"
     ]
    }
   ],
   "mistakes": [
    {
     "slip": "Overwriting cur.next before saving the node after it",
     "fix": "Store ListNode next = cur.next first, then change the link."
    },
    {
     "slip": "Calling fast.next.next without checking fast and fast.next",
     "fix": {
      "Java": "Loop while fast != null && fast.next != null. Check in that order.",
      "Python": "Loop while fast and fast.next. Check in that order."
     }
    },
    {
     "slip": "Special code for removing or inserting at the head",
     "fix": "Add a dummy node before the head. Then every node has a node before it."
    },
    {
     "slip": "Leaving an old link in place after reordering, which makes a loop",
     "fix": {
      "Java": "Set the last node's next to null when you cut or rejoin a list.",
      "Python": "Set the last node's next to None when you cut or rejoin a list."
     }
    },
    {
     "slip": "Returning head after the head itself may have changed",
     "fix": "Return dummy.next, or the new head your reverse step produced."
    }
   ],
   "tips": [
    "Draw four or five boxes with arrows and move the arrows by hand before you code.",
    "Hard list problems are small steps joined: find middle, reverse a half, then merge.",
    "Always test an empty list, one node and two nodes. Null pointer bugs hide there."
   ],
   "related": [
    {
     "topic": "Two Pointers",
     "why": "Slow and fast pointers are the same idea applied to a chain."
    },
    {
     "topic": "Heap / Priority Queue",
     "why": "Merging k sorted lists picks the smallest head with a heap."
    },
    {
     "topic": "Arrays & Hashing",
     "why": "Caches pair the list with a hash map for one step lookup."
    }
   ]
  }
 },
 "Math & Geometry": {
  "blurb": "Problems solved by a number rule or by careful index work on a grid, rather than by a special data structure.",
  "analogy": "Like doing sums on paper or turning a sheet of graph paper: follow the rule one digit or one cell at a time.",
  "signals": [
   "Numbers are given as digit lists, strings or another numeral system",
   "Mentions gcd, powers, or repeating a digit rule",
   "Rotate, transpose or walk a matrix in a set order",
   "Asks to do it in place with no extra grid",
   "Points on a plane that must form a shape"
  ],
  "avoid": [
   "The numbers are small and built-in arithmetic already fits",
   "The grid question is about reachability: use a graph search"
  ],
  "groups": [
   {
    "name": "Digits and carries",
    "note": "Handle a number one digit or one symbol at a time, the way you would on paper.",
    "ids": [
     "plus-one",
     "roman-to-integer",
     "excel-sheet-column-title",
     "happy-number",
     "multiply-strings"
    ]
   },
   {
    "name": "GCD and fast power",
    "note": "Shrink the problem quickly: by remainders for a gcd, by halving the exponent for a power.",
    "ids": [
     "greatest-common-divisor-of-strings",
     "insert-greatest-common-divisors-in-linked-list",
     "pow-x-n"
    ]
   },
   {
    "name": "Matrix index moves",
    "note": "Work out where each cell goes or which boundary comes next, then move by row and column index.",
    "ids": [
     "transpose-matrix",
     "rotate-image",
     "spiral-matrix",
     "set-matrix-zeroes"
    ]
   },
   {
    "name": "Points and shapes",
    "note": "Store the points in a hash map, fix part of the shape, and look up the corners that the rest must have.",
    "ids": [
     "detect-squares"
    ]
   }
  ],
  "guide": {
   "choose": [
    {
     "if": "A number is given as digits, a string or another numeral system",
     "then": "Digits and carries"
    },
    {
     "if": "Asks for a greatest common divisor or a large power computed quickly",
     "then": "GCD and fast power"
    },
    {
     "if": "Rotate, transpose, spiral or mark a matrix, often with no extra grid",
     "then": "Matrix index moves"
    },
    {
     "if": "Points on a plane must form a square or another shape, and you count how many do",
     "then": "Points and shapes"
    }
   ],
   "templates": [
    {
     "name": "Digit loop with carry",
     "use": "Add, multiply or convert numbers too large for built-in types, one digit at a time.",
     "java": [
      "String addDigits(String a, String b) {",
      "    StringBuilder out = new StringBuilder();",
      "    int i = a.length() - 1, j = b.length() - 1;",
      "    int carry = 0;",
      "    while (i >= 0 || j >= 0 || carry > 0) {",
      "        int sum = carry;",
      "        if (i >= 0) sum += a.charAt(i--) - '0';",
      "        if (j >= 0) sum += b.charAt(j--) - '0';",
      "        // change the base or the digit rule here",
      "        out.append(sum % 10);",
      "        carry = sum / 10;",
      "    }",
      "    return out.reverse().toString();",
      "}"
     ],
     "cost": "O(n) time, O(n) space",
     "python": [
      "def add_digits(a: str, b: str) -> str:",
      "    out = []",
      "    i, j = len(a) - 1, len(b) - 1",
      "    carry = 0",
      "    while i >= 0 or j >= 0 or carry > 0:",
      "        total = carry",
      "        if i >= 0:",
      "            total += int(a[i])",
      "            i -= 1",
      "        if j >= 0:",
      "            total += int(b[j])",
      "            j -= 1",
      "        # change the base or the digit rule here",
      "        out.append(str(total % 10))",
      "        carry = total // 10",
      "    return \"\".join(reversed(out))"
     ]
    },
    {
     "name": "GCD and fast power",
     "use": "Find the largest shared divisor, or raise a number to a big exponent in few steps.",
     "java": [
      "int gcd(int a, int b) {",
      "    while (b != 0) {",
      "        int rest = a % b;",
      "        a = b;",
      "        b = rest;",
      "    }",
      "    return a;",
      "}",
      "",
      "double power(double x, long n) { // pass n as a long",
      "    if (n < 0) {",
      "        x = 1 / x;",
      "        n = -n;",
      "    }",
      "    double result = 1;",
      "    while (n > 0) {",
      "        if ((n & 1) == 1) result *= x; // odd exponent",
      "        x *= x; // apply % mod here if one is given",
      "        n >>= 1;",
      "    }",
      "    return result;",
      "}"
     ],
     "cost": "O(log n) time, O(1) space",
     "python": [
      "def gcd(a: int, b: int) -> int:",
      "    while b != 0:",
      "        rest = a % b",
      "        a = b",
      "        b = rest",
      "    return a",
      "",
      "def power(x: float, n: int) -> float:  # Python ints never overflow",
      "    if n < 0:",
      "        x = 1 / x",
      "        n = -n",
      "    result = 1.0",
      "    while n > 0:",
      "        if n & 1 == 1:",
      "            result *= x  # odd exponent",
      "        x *= x  # apply % mod here if one is given",
      "        n >>= 1",
      "    return result"
     ]
    },
    {
     "name": "Spiral boundary walk",
     "use": "Visit a matrix layer by layer by shrinking four boundaries: top, bottom, left and right.",
     "java": [
      "List<Integer> spiral(int[][] m) {",
      "    List<Integer> out = new ArrayList<>();",
      "    int top = 0, bottom = m.length - 1;",
      "    int left = 0, right = m[0].length - 1;",
      "    while (top <= bottom && left <= right) {",
      "        for (int c = left; c <= right; c++)",
      "            out.add(m[top][c]); // visit rule goes here",
      "        top++;",
      "        for (int r = top; r <= bottom; r++)",
      "            out.add(m[r][right]);",
      "        right--;",
      "        if (top > bottom || left > right) break;",
      "        for (int c = right; c >= left; c--)",
      "            out.add(m[bottom][c]);",
      "        bottom--;",
      "        for (int r = bottom; r >= top; r--)",
      "            out.add(m[r][left]);",
      "        left++;",
      "    }",
      "    return out;",
      "}"
     ],
     "cost": "O(rows * cols) time, O(1) extra space",
     "python": [
      "def spiral(m: list[list[int]]) -> list[int]:",
      "    out = []",
      "    top, bottom = 0, len(m) - 1",
      "    left, right = 0, len(m[0]) - 1",
      "    while top <= bottom and left <= right:",
      "        for c in range(left, right + 1):",
      "            out.append(m[top][c])  # visit rule goes here",
      "        top += 1",
      "        for r in range(top, bottom + 1):",
      "            out.append(m[r][right])",
      "        right -= 1",
      "        if top > bottom or left > right:",
      "            break",
      "        for c in range(right, left - 1, -1):",
      "            out.append(m[bottom][c])",
      "        bottom -= 1",
      "        for r in range(bottom, top - 1, -1):",
      "            out.append(m[r][left])",
      "        left += 1",
      "    return out"
     ]
    }
   ],
   "mistakes": [
    {
     "slip": "Dropping the last carry after the digit loop ends",
     "fix": "Keep looping while a carry remains, or append it after the loop."
    },
    {
     "slip": {
      "Java": "Negating the exponent as an int, which overflows for the smallest int",
      "Python": "Forgetting the negative exponent, or looping n times instead of halving it"
     },
     "fix": {
      "Java": "Copy the exponent into a long before you flip its sign.",
      "Python": "Python integers do not overflow, so -n is always safe. Flip the base to 1 / x, make n positive, then square and halve."
     }
    },
    {
     "slip": "Walking a row or column twice in a spiral on a single row or column",
     "fix": "Check the boundaries again after the first two sides before walking back."
    },
    {
     "slip": "Overwriting matrix cells that are still needed later in an in-place change",
     "fix": "Use the first row and column as markers, or swap cells in a fixed cycle."
    },
    {
     "slip": "Counting a square of size zero, or counting a repeated point only once",
     "fix": "Skip a corner that equals the query point, and multiply the stored counts of the corners so every copy counts."
    }
   ],
   "tips": [
    "Work a tiny example by hand first. The paper steps usually are the algorithm.",
    "Ask about limits: negative numbers, zero, overflow, and an empty or single-row matrix.",
    "Rotate by 90 degrees in place as two easy steps: transpose, then reverse each row."
   ],
   "related": [
    {
     "topic": "Bit Manipulation",
     "why": "Fast power reads the exponent bit by bit, and shifts replace divides"
    },
    {
     "topic": "Arrays & Hashing",
     "why": "Point and digit problems often count items in a hash map"
    },
    {
     "topic": "Linked List",
     "why": "Adding two numbers stored as lists uses the same carry loop"
    }
   ]
  }
 },
 "Segment Trees": {
  "blurb": "A segment tree stores answers for chunks of an array in a tree, so both changing values and asking about any range take about log n steps. With lazy notes it can also change a whole range at once.",
  "analogy": "Like a company where each manager keeps the total for their team, so a question about many people needs only a few managers.",
  "signals": [
   "Many range queries mixed with updates to the same data",
   "Asks for the sum, minimum or maximum over a range again and again",
   "A whole range is overwritten, switched on or off, or raised at once, and later ranges are asked about",
   "A prefix sum array would need rebuilding after every change"
  ],
  "avoid": [
   "The array never changes: a prefix sum array is simpler and faster",
   "Only a few queries: a plain loop over the range is fine"
  ],
  "groups": [
   {
    "name": "Point update, range query",
    "note": "A tree of per-range sums lets one value change and any range be summed in about log n steps.",
    "ids": [
     "range-sum-query-mutable"
    ]
   },
   {
    "name": "Range updates with lazy notes",
    "note": "A whole range changes at once: the tree writes the change on a few big nodes, leaves a note there, and pushes it down only when something has to look below.",
    "ids": [
     "falling-squares",
     "range-module"
    ]
   }
  ],
  "guide": {
   "choose": [
    {
     "if": "Range sum, min or max is asked many times while single values keep changing",
     "then": "Point update, range query"
    },
    {
     "if": "A whole range is set, covered or cleared in one go, and you then ask for the max over a range or whether a range is fully covered",
     "then": "Range updates with lazy notes"
    }
   ],
   "templates": [
    {
     "name": "Segment tree, point update",
     "use": "Change one value and ask about any range, for sum, min or max. Start calls at node 1 over 0 to n - 1.",
     "java": [
      "int[] tree; // size 4 * n, node 1 is the root",
      "",
      "void update(int node, int lo, int hi, int i, int val) {",
      "    if (lo == hi) {",
      "        tree[node] = val;",
      "        return;",
      "    }",
      "    int mid = (lo + hi) / 2;",
      "    if (i <= mid) update(2 * node, lo, mid, i, val);",
      "    else update(2 * node + 1, mid + 1, hi, i, val);",
      "    // combine rule: swap + for Math.min or Math.max",
      "    tree[node] = tree[2 * node] + tree[2 * node + 1];",
      "}",
      "",
      "int query(int node, int lo, int hi, int l, int r) {",
      "    if (r < lo || hi < l) return 0; // no overlap",
      "    if (l <= lo && hi <= r) return tree[node];",
      "    int mid = (lo + hi) / 2;",
      "    return query(2 * node, lo, mid, l, r)",
      "        + query(2 * node + 1, mid + 1, hi, l, r);",
      "}"
     ],
     "cost": "O(log n) per update or query, O(n) space",
     "python": [
      "tree: list[int] = []  # size 4 * n, node 1 is the root",
      "",
      "def update(node: int, lo: int, hi: int, i: int, val: int) -> None:",
      "    if lo == hi:",
      "        tree[node] = val",
      "        return",
      "    mid = (lo + hi) // 2",
      "    if i <= mid:",
      "        update(2 * node, lo, mid, i, val)",
      "    else:",
      "        update(2 * node + 1, mid + 1, hi, i, val)",
      "    # combine rule: swap + for min or max",
      "    tree[node] = tree[2 * node] + tree[2 * node + 1]",
      "",
      "def query(node: int, lo: int, hi: int, l: int, r: int) -> int:",
      "    if r < lo or hi < l:",
      "        return 0  # no overlap",
      "    if l <= lo and hi <= r:",
      "        return tree[node]",
      "    mid = (lo + hi) // 2",
      "    return (query(2 * node, lo, mid, l, r)",
      "            + query(2 * node + 1, mid + 1, hi, l, r))"
     ]
    },
    {
     "name": "Segment tree, range assign with lazy notes",
     "use": "Set every slot of a range to one value and ask for the maximum of a range. A node fully inside the range takes the value and keeps a note for its children.",
     "java": [
      "int[] max, lazy;   // size 4 * n; lazy 0 = no note",
      "",
      "void pushDown(int node) {",
      "    if (lazy[node] == 0) return;",
      "    for (int c = 2 * node; c <= 2 * node + 1; c++) {",
      "        max[c] = lazy[node];",
      "        lazy[c] = lazy[node];",
      "    }",
      "    lazy[node] = 0;",
      "}",
      "",
      "void assign(int node, int lo, int hi, int l, int r, int h) {",
      "    if (r < lo || hi < l) return;              // no overlap",
      "    if (l <= lo && hi <= r) {                  // fully inside",
      "        max[node] = h;",
      "        lazy[node] = h;                        // leave a note, stop here",
      "        return;",
      "    }",
      "    pushDown(node);                            // about to look below",
      "    int mid = (lo + hi) / 2;",
      "    assign(2 * node, lo, mid, l, r, h);",
      "    assign(2 * node + 1, mid + 1, hi, l, r, h);",
      "    max[node] = Math.max(max[2 * node], max[2 * node + 1]);",
      "}",
      "",
      "int query(int node, int lo, int hi, int l, int r) {",
      "    if (r < lo || hi < l) return 0;",
      "    if (l <= lo && hi <= r) return max[node];",
      "    pushDown(node);",
      "    int mid = (lo + hi) / 2;",
      "    return Math.max(query(2 * node, lo, mid, l, r),",
      "                    query(2 * node + 1, mid + 1, hi, l, r));",
      "}"
     ],
     "cost": "O(log n) per assign and per query, O(n) space",
     "python": [
      "mx: list[int] = []     # size 4 * n, the max of each node",
      "lazy: list[int] = []   # size 4 * n; lazy 0 = no note",
      "",
      "def push_down(node: int) -> None:",
      "    if lazy[node] == 0:",
      "        return",
      "    for c in (2 * node, 2 * node + 1):",
      "        mx[c] = lazy[node]",
      "        lazy[c] = lazy[node]",
      "    lazy[node] = 0",
      "",
      "def assign(node: int, lo: int, hi: int, l: int, r: int, h: int) -> None:",
      "    if r < lo or hi < l:                # no overlap",
      "        return",
      "    if l <= lo and hi <= r:             # fully inside",
      "        mx[node] = h",
      "        lazy[node] = h                  # leave a note, stop here",
      "        return",
      "    push_down(node)                     # about to look below",
      "    mid = (lo + hi) // 2",
      "    assign(2 * node, lo, mid, l, r, h)",
      "    assign(2 * node + 1, mid + 1, hi, l, r, h)",
      "    mx[node] = max(mx[2 * node], mx[2 * node + 1])",
      "",
      "def query(node: int, lo: int, hi: int, l: int, r: int) -> int:",
      "    if r < lo or hi < l:",
      "        return 0",
      "    if l <= lo and hi <= r:",
      "        return mx[node]",
      "    push_down(node)",
      "    mid = (lo + hi) // 2",
      "    return max(query(2 * node, lo, mid, l, r),",
      "               query(2 * node + 1, mid + 1, hi, l, r))"
     ]
    },
    {
     "name": "Fenwick tree for sums",
     "use": "A shorter structure when you only need range sums with single-value changes.",
     "java": [
      "int[] bit; // size n + 1, slot 0 is not used",
      "",
      "void add(int i, int delta) { // add delta at index i",
      "    for (i++; i < bit.length; i += i & -i)",
      "        bit[i] += delta;",
      "}",
      "",
      "int prefix(int i) { // sum of indexes 0 to i",
      "    int sum = 0;",
      "    for (i++; i > 0; i -= i & -i)",
      "        sum += bit[i];",
      "    return sum;",
      "}",
      "",
      "int rangeSum(int l, int r) {",
      "    // to set a value, add the difference from the old one",
      "    return prefix(r) - prefix(l - 1);",
      "}"
     ],
     "cost": "O(log n) per update or query, O(n) space",
     "python": [
      "bit: list[int] = []  # size n + 1, slot 0 is not used",
      "",
      "def add(i: int, delta: int) -> None:  # add delta at index i",
      "    i += 1",
      "    while i < len(bit):",
      "        bit[i] += delta",
      "        i += i & -i",
      "",
      "def prefix(i: int) -> int:  # sum of indexes 0 to i",
      "    total = 0",
      "    i += 1",
      "    while i > 0:",
      "        total += bit[i]",
      "        i -= i & -i",
      "    return total",
      "",
      "def range_sum(l: int, r: int) -> int:",
      "    # to set a value, add the difference from the old one",
      "    return prefix(r) - prefix(l - 1)"
     ]
    },
    {
     "name": "Sorted map of ranges",
     "use": "Ranges are added over time and you ask if a span is fully covered. Ranges include left, exclude right.",
     "java": [
      "TreeMap<Integer, Integer> ranges = new TreeMap<>();",
      "// key = range start, value = range end (not included)",
      "",
      "void addRange(int left, int right) {",
      "    Integer s = ranges.floorKey(left);",
      "    if (s != null && ranges.get(s) >= left) left = s;",
      "    s = ranges.floorKey(right);",
      "    if (s != null && ranges.get(s) > right)",
      "        right = ranges.get(s);",
      "    // drop every range swallowed by the new one",
      "    ranges.subMap(left, true, right, true).clear();",
      "    ranges.put(left, right);",
      "}",
      "",
      "boolean covers(int left, int right) {",
      "    Integer s = ranges.floorKey(left);",
      "    return s != null && ranges.get(s) >= right;",
      "}"
     ],
     "cost": "O(log n) per call on average, O(n) space",
     "python": [
      "from bisect import bisect_left, bisect_right",
      "",
      "# Python has no sorted map: keep sorted starts plus a dict",
      "starts: list[int] = []      # range starts, kept sorted",
      "ends: dict[int, int] = {}   # range start -> range end (not included)",
      "",
      "def floor_key(x: int) -> int | None:  # biggest start <= x",
      "    i = bisect_right(starts, x) - 1",
      "    return starts[i] if i >= 0 else None",
      "",
      "def add_range(left: int, right: int) -> None:",
      "    s = floor_key(left)",
      "    if s is not None and ends[s] >= left:",
      "        left = s",
      "    s = floor_key(right)",
      "    if s is not None and ends[s] > right:",
      "        right = ends[s]",
      "    # drop every range swallowed by the new one",
      "    lo, hi = bisect_left(starts, left), bisect_right(starts, right)",
      "    for gone in starts[lo:hi]:",
      "        del ends[gone]",
      "    starts[lo:hi] = [left]",
      "    ends[left] = right",
      "",
      "def covers(left: int, right: int) -> bool:",
      "    s = floor_key(left)",
      "    return s is not None and ends[s] >= right"
     ]
    }
   ],
   "mistakes": [
    {
     "slip": "Giving the tree array only 2 * n slots in the recursive version",
     "fix": "Allocate 4 * n slots. The recursive layout can reach past 2 * n."
    },
    {
     "slip": "Returning 0 for no overlap when the query is a minimum or maximum",
     "fix": "Return a neutral value: 0 for sum, a huge number for min, a tiny number for max."
    },
    {
     "slip": "Forgetting to recompute the parent after changing a child",
     "fix": "After the recursive update, rebuild the node from its two children every time."
    },
    {
     "slip": "Mixing ranges that include the right end with ranges that do not",
     "fix": "Pick one rule, say it out loud, and keep it in every method."
    },
    {
     "slip": "Going below a node that still holds a lazy note, so the children show old values.",
     "fix": "Call pushDown at the top of every partial-overlap step, in updates and in queries."
    }
   ],
   "tips": [
    "Start with the simple answer: prefix sums if nothing changes, a loop if queries are few.",
    "Explain the three query cases: no overlap, full overlap, and partial overlap that splits in two.",
    "If only sums are needed, offer a Fenwick tree. It is shorter and easier to get right.",
    "For range updates, say the lazy idea in one line: write the change on the big node, leave a note, and push it down only when you must look below."
   ],
   "related": [
    {
     "topic": "Arrays & Hashing",
     "why": "Prefix sums are the simpler tool when the array never changes"
    },
    {
     "topic": "Trees",
     "why": "A segment tree is a binary tree walked with the same recursion"
    },
    {
     "topic": "Intervals",
     "why": "Merging and covering ranges uses the same overlap checks"
    }
   ]
  }
 },
 "Sliding Window": {
  "blurb": "Look at a contiguous stretch of a list through a window, and slide it along by adding one item on the right and dropping one on the left, instead of recounting every stretch from scratch.",
  "analogy": "Looking out of a moving train window: one new house comes into view as one old house leaves it.",
  "signals": [
   "Longest or shortest substring or subarray that meets a condition",
   "Every stretch of exactly k items in a row",
   "'At most k' or 'no more than k distinct' inside a contiguous run",
   "Does a string contain a rearrangement of another string"
  ],
  "avoid": [
   "Items may be picked from anywhere, not next to each other: not a window",
   "Sums with negative numbers: shrinking no longer helps, use prefix sums"
  ],
  "groups": [
   {
    "name": "Running best so far",
    "note": "One pass that remembers the best earlier value (the lowest price so far) and compares each new item with it.",
    "ids": [
     "best-time-to-buy-and-sell-stock"
    ]
   },
   {
    "name": "Fixed size window",
    "note": "The window never grows past a set length: each step adds one item on the right and removes one on the left.",
    "ids": [
     "maximum-average-subarray-i",
     "contains-duplicate-ii",
     "repeated-dna-sequences"
    ]
   },
   {
    "name": "Windows matching letter counts",
    "note": "Keep counts of what the window holds and compare them with the counts needed to spot a rearrangement.",
    "ids": [
     "permutation-in-string",
     "find-all-anagrams-in-a-string",
     "substring-with-concatenation-of-all-words"
    ]
   },
   {
    "name": "Longest valid window",
    "note": "Grow the right edge; when the window breaks the rule, move the left edge until it is valid again.",
    "ids": [
     "longest-unique-substring",
     "fruit-into-baskets",
     "longest-repeating-character-replacement"
    ]
   },
   {
    "name": "Shortest covering window",
    "note": "Grow until the window has everything needed, then shrink from the left while it still does.",
    "ids": [
     "minimum-size-subarray-sum",
     "minimum-window-substring"
    ]
   },
   {
    "name": "Monotonic deque windows",
    "note": "A deque keeps only the candidates that can still win, so the best of the window is always at its front.",
    "ids": [
     "sliding-window-maximum",
     "shortest-subarray-with-sum-at-least-k"
    ]
   }
  ],
  "guide": {
   "choose": [
    {
     "if": "One earlier value is all that matters for each new item, such as the cheapest buy day before a sell day",
     "then": "Running best so far"
    },
    {
     "if": "The stretch has a given length k: its score, or the piece of text it holds, updates with one item in and one item out",
     "then": "Fixed size window"
    },
    {
     "if": "Find where a rearrangement of another string (or of a list of words) appears",
     "then": "Windows matching letter counts"
    },
    {
     "if": "Longest substring or subarray that stays within a limit, such as no repeats",
     "then": "Longest valid window"
    },
    {
     "if": "Shortest substring or subarray that contains everything required or reaches a sum",
     "then": "Shortest covering window"
    },
    {
     "if": "The largest or smallest item of every window is asked, or the shortest subarray with a sum when numbers can be negative",
     "then": "Monotonic deque windows"
    }
   ],
   "templates": [
    {
     "name": "Fixed size window",
     "use": "Every stretch of exactly k items must be scored, and the score can be updated by one in, one out.",
     "java": [
      "int bestFixedWindow(int[] nums, int k) {",
      "    // assumes 1 <= k <= nums.length",
      "    int windowSum = 0;",
      "    for (int i = 0; i < k; i++) {",
      "        windowSum += nums[i]; // build the first window",
      "    }",
      "    int best = windowSum;",
      "    for (int right = k; right < nums.length; right++) {",
      "        windowSum += nums[right];     // item entering",
      "        windowSum -= nums[right - k]; // item leaving",
      "        // problem-specific: score this window",
      "        best = Math.max(best, windowSum);",
      "    }",
      "    return best;",
      "}"
     ],
     "cost": "O(n) time, O(1) space",
     "python": [
      "def best_fixed_window(nums: list[int], k: int) -> int:",
      "    # assumes 1 <= k <= len(nums)",
      "    window_sum = 0",
      "    for i in range(k):",
      "        window_sum += nums[i]  # build the first window",
      "    best = window_sum",
      "    for right in range(k, len(nums)):",
      "        window_sum += nums[right]      # item entering",
      "        window_sum -= nums[right - k]  # item leaving",
      "        # problem-specific: score this window",
      "        best = max(best, window_sum)",
      "    return best"
     ]
    },
    {
     "name": "Longest valid window",
     "use": "You want the longest stretch that obeys a rule, and adding items can only break the rule.",
     "java": [
      "int longestValid(String s) {",
      "    int[] count = new int[128]; // count of each character",
      "    int left = 0;",
      "    int best = 0;",
      "    for (int right = 0; right < s.length(); right++) {",
      "        char in = s.charAt(right);",
      "        count[in]++;",
      "        // problem-specific: the test for a broken window",
      "        while (count[in] > 1) {",
      "            count[s.charAt(left)]--;",
      "            left++;",
      "        }",
      "        // the window left..right is valid here",
      "        best = Math.max(best, right - left + 1);",
      "    }",
      "    return best;",
      "}"
     ],
     "cost": "O(n) time, O(1) space for a fixed alphabet",
     "python": [
      "def longest_valid(s: str) -> int:",
      "    count = [0] * 128  # count of each character",
      "    left = 0",
      "    best = 0",
      "    for right in range(len(s)):",
      "        entering = ord(s[right])",
      "        count[entering] += 1",
      "        # problem-specific: the test for a broken window",
      "        while count[entering] > 1:",
      "            count[ord(s[left])] -= 1",
      "            left += 1",
      "        # the window left..right is valid here",
      "        best = max(best, right - left + 1)",
      "    return best"
     ]
    },
    {
     "name": "Shortest covering window",
     "use": "You want the shortest stretch that reaches a goal, and adding items can only help reach it.",
     "java": [
      "int shortestCovering(int[] nums, int target) {",
      "    int left = 0;",
      "    int sum = 0;",
      "    int best = Integer.MAX_VALUE;",
      "    for (int right = 0; right < nums.length; right++) {",
      "        sum += nums[right];",
      "        // problem-specific: the test for \"has enough\"",
      "        while (sum >= target) {",
      "            // record first, then try to shrink",
      "            best = Math.min(best, right - left + 1);",
      "            sum -= nums[left];",
      "            left++;",
      "        }",
      "    }",
      "    return best == Integer.MAX_VALUE ? 0 : best;",
      "}"
     ],
     "cost": "O(n) time, O(1) space",
     "python": [
      "def shortest_covering(nums: list[int], target: int) -> int:",
      "    left = 0",
      "    total = 0",
      "    best = float(\"inf\")",
      "    for right in range(len(nums)):",
      "        total += nums[right]",
      "        # problem-specific: the test for \"has enough\"",
      "        while total >= target:",
      "            # record first, then try to shrink",
      "            best = min(best, right - left + 1)",
      "            total -= nums[left]",
      "            left += 1",
      "    return 0 if best == float(\"inf\") else best"
     ]
    }
   ],
   "mistakes": [
    {
     "slip": "Recording the answer in the wrong place",
     "fix": "Longest: record after the shrink loop, when valid. Shortest: record inside the loop, before shrinking."
    },
    {
     "slip": "Using if instead of while to shrink a variable window",
     "fix": "One new item can require dropping several old ones. Loop until the window is valid again."
    },
    {
     "slip": "Window length off by one",
     "fix": "The window left..right, both included, holds right - left + 1 items."
    },
    {
     "slip": "Moving left without undoing that item's effect on the counts or the sum",
     "fix": "Mirror every update: whatever you add when an item enters, subtract when it leaves."
    },
    {
     "slip": "Using a shrinking window on sums when the numbers can be negative",
     "fix": "Shrinking no longer moves the sum one way. Use prefix sums with a hash map instead."
    }
   ],
   "tips": [
    "Say why it is O(n): each index enters the window once and leaves at most once, so the inner loop is not O(n^2).",
    "Before coding, state in one sentence what makes a window valid and what data you keep to test that quickly.",
    "'Exactly k' is often easiest as the count for 'at most k' minus the count for 'at most k - 1'."
   ],
   "related": [
    {
     "topic": "Two Pointers",
     "why": "The same two-index idea, used on sorted data or from both ends."
    },
    {
     "topic": "Arrays & Hashing",
     "why": "Prefix sums with a map handle subarray sums when numbers can be negative."
    },
    {
     "topic": "Heap / Priority Queue",
     "why": "Window maximum or median needs a deque or heap to track the best item."
    }
   ]
  }
 },
 "Stack": {
  "blurb": "A stack is a pile where you only add to and take from the top. It fits problems where the most recent unfinished item is the first one that must be dealt with.",
  "analogy": "A pile of plates: the last plate you put on top is the first one you take off.",
  "signals": [
   "Matching pairs such as brackets, or nested structure",
   "Undo or cancel the most recent item",
   "Next greater or next smaller element for every position",
   "How far back a value stays the largest or the smallest"
  ],
  "avoid": [
   "Items must leave in the order they arrived: that is a queue",
   "You need the smallest of all items at any time, not the latest: use a heap"
  ],
  "groups": [
   {
    "name": "Last in, first out",
    "note": "Push items as they arrive; each new token only ever deals with the most recent items on top.",
    "ids": [
     "valid-parentheses",
     "baseball-game",
     "evaluate-reverse-polish-notation",
     "simplify-path",
     "asteroid-collision",
     "decode-string"
    ]
   },
   {
    "name": "Stack design",
    "note": "Combine stacks or queues, or store extra data beside each item, to offer a new operation cheaply.",
    "ids": [
     "implement-queue-using-stacks",
     "implement-stack-using-queues",
     "min-stack",
     "maximum-frequency-stack"
    ]
   },
   {
    "name": "Monotonic stack",
    "note": "Keep the stack in sorted order: items wait on it until a bigger one arrives and answers them.",
    "ids": [
     "next-greater-element-i",
     "daily-temperatures",
     "next-greater-element-ii",
     "online-stock-span",
     "car-fleet"
    ]
   },
   {
    "name": "Histogram and spans",
    "note": "Use a monotonic stack to find how far each bar reaches left and right before a smaller one stops it.",
    "ids": [
     "largest-rectangle-in-histogram",
     "sum-of-subarray-minimums",
     "maximal-rectangle"
    ]
   }
  ],
  "guide": {
   "choose": [
    {
     "if": "Brackets, nesting, undo, or tokens that cancel or combine with the most recent item",
     "then": "Last in, first out"
    },
    {
     "if": "Asks you to build a class, such as a stack that also returns its minimum in O(1)",
     "then": "Stack design"
    },
    {
     "if": "For each item, find the next greater or smaller one, or how long until that happens",
     "then": "Monotonic stack"
    },
    {
     "if": "Largest rectangle, or a total over all subarrays of each one's minimum",
     "then": "Histogram and spans"
    }
   ],
   "templates": [
    {
     "name": "Match with the top",
     "use": "Tokens arrive one by one and each closing token must pair with the most recent open one.",
     "java": [
      "boolean isBalanced(String s) {",
      "    Deque<Character> stack = new ArrayDeque<>();",
      "    for (char c : s.toCharArray()) {",
      "        if (c == '(' || c == '[' || c == '{') {",
      "            stack.push(c); // an opener waits on the stack",
      "            continue;",
      "        }",
      "        if (stack.isEmpty()) return false;",
      "        char open = stack.pop();",
      "        // problem-specific: does the top match c?",
      "        boolean ok = (open == '(' && c == ')')",
      "                || (open == '[' && c == ']')",
      "                || (open == '{' && c == '}');",
      "        if (!ok) return false;",
      "    }",
      "    return stack.isEmpty(); // nothing may be left open",
      "}"
     ],
     "cost": "O(n) time, O(n) space",
     "python": [
      "def is_balanced(s: str) -> bool:",
      "    stack = []  # a Python list works as a stack",
      "    for c in s:",
      "        if c in \"([{\":",
      "            stack.append(c)  # an opener waits on the stack",
      "            continue",
      "        if not stack:",
      "            return False",
      "        opener = stack.pop()",
      "        # problem-specific: does the top match c?",
      "        ok = ((opener == \"(\" and c == \")\")",
      "              or (opener == \"[\" and c == \"]\")",
      "              or (opener == \"{\" and c == \"}\"))",
      "        if not ok:",
      "            return False",
      "    return not stack  # nothing may be left open"
     ]
    },
    {
     "name": "Monotonic stack",
     "use": "Every position needs its next greater or next smaller item. Flip the comparison for smaller.",
     "java": [
      "int[] nextGreater(int[] nums) {",
      "    int[] answer = new int[nums.length];",
      "    Arrays.fill(answer, -1); // -1 means no greater item",
      "    // indexes still waiting for a greater item",
      "    Deque<Integer> stack = new ArrayDeque<>();",
      "    for (int i = 0; i < nums.length; i++) {",
      "        while (!stack.isEmpty()",
      "                && nums[stack.peek()] < nums[i]) {",
      "            int waiting = stack.pop();",
      "            // problem-specific: nums[i] answers waiting",
      "            answer[waiting] = nums[i];",
      "        }",
      "        stack.push(i);",
      "    }",
      "    return answer;",
      "}"
     ],
     "cost": "O(n) time, O(n) space",
     "python": [
      "def next_greater(nums: list[int]) -> list[int]:",
      "    answer = [-1] * len(nums)  # -1 means no greater item",
      "    # indexes still waiting for a greater item",
      "    stack = []",
      "    for i in range(len(nums)):",
      "        while stack and nums[stack[-1]] < nums[i]:",
      "            waiting = stack.pop()",
      "            # problem-specific: nums[i] answers waiting",
      "            answer[waiting] = nums[i]",
      "        stack.append(i)",
      "    return answer"
     ]
    },
    {
     "name": "Widest span per bar",
     "use": "Each bar or value needs the widest stretch in which it is the smallest one.",
     "java": [
      "int largestRectangle(int[] heights) {",
      "    Deque<Integer> stack = new ArrayDeque<>(); // indexes",
      "    int n = heights.length;",
      "    int best = 0;",
      "    for (int i = 0; i <= n; i++) {",
      "        // a final bar of height 0 empties the stack",
      "        int cur = (i == n) ? 0 : heights[i];",
      "        while (!stack.isEmpty()",
      "                && heights[stack.peek()] >= cur) {",
      "            int h = heights[stack.pop()];",
      "            boolean none = stack.isEmpty();",
      "            int prev = none ? -1 : stack.peek();",
      "            int width = i - prev - 1;",
      "            // problem-specific: use h and width",
      "            best = Math.max(best, h * width);",
      "        }",
      "        stack.push(i);",
      "    }",
      "    return best;",
      "}"
     ],
     "cost": "O(n) time, O(n) space",
     "python": [
      "def largest_rectangle(heights: list[int]) -> int:",
      "    stack = []  # indexes",
      "    n = len(heights)",
      "    best = 0",
      "    for i in range(n + 1):",
      "        # a final bar of height 0 empties the stack",
      "        cur = 0 if i == n else heights[i]",
      "        while stack and heights[stack[-1]] >= cur:",
      "            h = heights[stack.pop()]",
      "            prev = stack[-1] if stack else -1",
      "            width = i - prev - 1",
      "            # problem-specific: use h and width",
      "            best = max(best, h * width)",
      "        stack.append(i)",
      "    return best"
     ]
    }
   ],
   "mistakes": [
    {
     "slip": "Calling pop or peek on an empty stack",
     "fix": "Check isEmpty first. A closing bracket with nothing open is an invalid input, not a crash."
    },
    {
     "slip": "Pushing values on a monotonic stack when you later need distances",
     "fix": "Push indexes. You can always read the value from the array, and the index gives the distance."
    },
    {
     "slip": "Forgetting the items still on the stack when the loop ends",
     "fix": "Give them a default answer up front, or run one extra step with a value that pops everything."
    },
    {
     "slip": {
      "Java": "Using the old java.util.Stack class",
      "Python": "Using list.pop(0) or list.insert(0, x) when the problem needs a queue"
     },
     "fix": {
      "Java": "Use an ArrayDeque through the Deque interface, with push, pop and peek. It is faster and preferred.",
      "Python": "A plain list is the right stack: append and pop work at the end in O(1). For a queue use collections.deque, whose popleft is O(1)."
     }
    },
    {
     "slip": "Counting equal values twice in span problems",
     "fix": "Use a strict comparison on one side and a non-strict one on the other, so ties belong to one side only."
    }
   ],
   "tips": [
    "Say what the stack holds at every moment, for example 'indexes still waiting for a warmer day'.",
    "Explain the O(n) cost: every index is pushed once and popped at most once, even with the inner while loop.",
    "For next greater, keep the stack decreasing. For next smaller, keep it increasing. Say which one you chose."
   ],
   "related": [
    {
     "topic": "Heap / Priority Queue",
     "why": "Use a heap when you need the smallest or largest of all items, not the latest."
    },
    {
     "topic": "Trees",
     "why": "A stack replaces recursion when you walk a tree with a loop."
    },
    {
     "topic": "Sliding Window",
     "why": "The window maximum uses a monotonic deque, a stack open at both ends."
    }
   ]
  }
 },
 "Trees": {
  "blurb": "A tree is a set of nodes where each node has children below it. Most tree problems are solved by doing the same small job at every node, usually with recursion.",
  "analogy": "A family tree: to learn something about a person, ask each child the same question and combine their answers.",
  "signals": [
   "The input is a root node with left and right children",
   "The answer for a node depends on the answers of its children",
   "You need to visit nodes level by level or in a set order",
   "The tree is a binary search tree: smaller left, larger right",
   "Build a tree from, or turn a tree into, a flat list"
  ],
  "avoid": [
   "Nodes can link back and form loops: that is a graph and needs a visited set",
   "You only need sorted lookups on flat data: a sorted array or map is simpler"
  ],
  "groups": [
   {
    "name": "Traversal orders",
    "note": "Visit every node once; the only choice is when the node comes relative to its children.",
    "ids": [
     "binary-tree-preorder-traversal",
     "binary-tree-inorder-traversal",
     "binary-tree-postorder-traversal"
    ]
   },
   {
    "name": "Simple recursive walks",
    "note": "Do one small thing at the node, then call the same function on left and right.",
    "ids": [
     "maximum-depth-of-binary-tree",
     "invert-binary-tree",
     "same-tree",
     "subtree-of-another-tree",
     "count-good-nodes-in-binary-tree"
    ]
   },
   {
    "name": "Level by level",
    "note": "A queue holds one whole level at a time, so nodes come out top to bottom.",
    "ids": [
     "level-order",
     "binary-tree-right-side-view"
    ]
   },
   {
    "name": "Answers passed upward",
    "note": "Each node gets a result from its children, combines it, and returns one value to its parent.",
    "ids": [
     "diameter-of-binary-tree",
     "balanced-binary-tree",
     "delete-leaves-with-a-given-value",
     "lowest-common-ancestor-of-a-binary-tree",
     "house-robber-iii",
     "binary-tree-maximum-path-sum"
    ]
   },
   {
    "name": "Binary search trees",
    "note": "Smaller values sit left and larger right, so one comparison picks the side to go to.",
    "ids": [
     "insert-into-a-binary-search-tree",
     "lowest-common-ancestor-of-a-binary-search-tree",
     "validate-bst",
     "kth-smallest-element-in-a-bst",
     "delete-node-in-a-bst"
    ]
   },
   {
    "name": "Building and encoding trees",
    "note": "Make the node for the current part, split what is left into the parts below it, and build each part the same way.",
    "ids": [
     "construct-quad-tree",
     "construct-binary-tree-from-preorder-and-inorder-traversal",
     "serialize-and-deserialize-binary-tree"
    ]
   }
  ],
  "guide": {
   "choose": [
    {
     "if": "Return the node values in preorder, inorder or postorder",
     "then": "Traversal orders"
    },
    {
     "if": "Depth, mirror, equality or a count that one plain recursive visit can answer",
     "then": "Simple recursive walks"
    },
    {
     "if": "The answer is grouped by depth, or asks for what is seen from one side",
     "then": "Level by level"
    },
    {
     "if": "Balance, diameter, best path or common ancestor: a node needs results from both children",
     "then": "Answers passed upward"
    },
    {
     "if": "The tree is a BST and you search, insert, delete, validate or want the kth value",
     "then": "Binary search trees"
    },
    {
     "if": "Build a tree from traversal lists, or turn a tree into a string and back",
     "then": "Building and encoding trees"
    }
   ],
   "templates": [
    {
     "name": "Return value upward",
     "use": "Each node combines what its two children return, and may update a best answer on the way.",
     "java": [
      "int best = 0;",
      "",
      "int dfs(TreeNode node) {",
      "    if (node == null) return 0; // empty tree answer",
      "    int left = dfs(node.left);",
      "    int right = dfs(node.right);",
      "    // answer that bends through this node",
      "    best = Math.max(best, left + right);",
      "    // one value the parent can extend",
      "    return 1 + Math.max(left, right);",
      "}"
     ],
     "cost": "O(n) time, O(h) space for a tree of height h",
     "python": [
      "best = 0",
      "",
      "def dfs(node: TreeNode | None) -> int:",
      "    global best",
      "    if node is None:",
      "        return 0  # empty tree answer",
      "    left = dfs(node.left)",
      "    right = dfs(node.right)",
      "    # answer that bends through this node",
      "    best = max(best, left + right)",
      "    # one value the parent can extend",
      "    return 1 + max(left, right)"
     ]
    },
    {
     "name": "Level order with queue",
     "use": "You need nodes one depth at a time, such as level lists, side views or shortest depth.",
     "java": [
      "List<List<Integer>> levels(TreeNode root) {",
      "    List<List<Integer>> res = new ArrayList<>();",
      "    if (root == null) return res;",
      "    Queue<TreeNode> q = new ArrayDeque<>();",
      "    q.add(root);",
      "    while (!q.isEmpty()) {",
      "        int size = q.size(); // nodes on this level",
      "        List<Integer> level = new ArrayList<>();",
      "        for (int i = 0; i < size; i++) {",
      "            TreeNode n = q.poll();",
      "            level.add(n.val); // per node work goes here",
      "            if (n.left != null) q.add(n.left);",
      "            if (n.right != null) q.add(n.right);",
      "        }",
      "        res.add(level);",
      "    }",
      "    return res;",
      "}"
     ],
     "cost": "O(n) time, O(w) space for the widest level w",
     "python": [
      "from collections import deque",
      "",
      "def levels(root: TreeNode | None) -> list[list[int]]:",
      "    res = []",
      "    if root is None:",
      "        return res",
      "    q = deque([root])",
      "    while q:",
      "        size = len(q)  # nodes on this level",
      "        level = []",
      "        for _ in range(size):",
      "            n = q.popleft()",
      "            level.append(n.val)  # per node work goes here",
      "            if n.left is not None:",
      "                q.append(n.left)",
      "            if n.right is not None:",
      "                q.append(n.right)",
      "        res.append(level)",
      "    return res"
     ]
    },
    {
     "name": "BST guided walk",
     "use": "The tree is a binary search tree, so one comparison at each node picks left or right.",
     "java": [
      "TreeNode find(TreeNode root, int target) {",
      "    TreeNode cur = root;",
      "    while (cur != null) {",
      "        if (target == cur.val) return cur; // found it",
      "        // problem rule: record cur here if it is useful",
      "        if (target < cur.val) cur = cur.left;",
      "        else cur = cur.right;",
      "    }",
      "    return null; // walked off the tree: not present",
      "}"
     ],
     "cost": "O(h) time, O(1) space for a tree of height h",
     "python": [
      "def find(root: TreeNode | None, target: int) -> TreeNode | None:",
      "    cur = root",
      "    while cur is not None:",
      "        if target == cur.val:",
      "            return cur  # found it",
      "        # problem rule: record cur here if it is useful",
      "        if target < cur.val:",
      "            cur = cur.left",
      "        else:",
      "            cur = cur.right",
      "    return None  # walked off the tree: not present"
     ]
    }
   ],
   "mistakes": [
    {
     "slip": {
      "Java": "Forgetting the null check at the top of the recursive function",
      "Python": "Forgetting the None check at the top of the recursive function"
     },
     "fix": {
      "Java": "Start every tree function with if (node == null) and return the empty answer.",
      "Python": "Start every tree function with if not node: (or if node is None:) and return the empty answer."
     }
    },
    {
     "slip": "Validating a BST by comparing a node only with its two children",
     "fix": "Pass a low and high bound down. Every node in a subtree must stay inside them."
    },
    {
     "slip": "Mixing up the value returned to the parent with the final answer",
     "fix": "Return what the parent can extend. Keep the overall best in a separate field."
    },
    {
     "slip": "Level order without saving the queue size before the inner loop",
     "fix": {
      "Java": "Read int size = q.size() first. The queue grows while you add children.",
      "Python": "Read size = len(q) first and loop for _ in range(size). The queue grows while you add children."
     }
    },
    {
     "slip": "Assuming the tree is balanced when stating time or stack depth",
     "fix": "Say height h. A tree that leans one way has h equal to n."
    }
   ],
   "tips": [
    "Before coding, say what the function returns for one node. The rest follows from that.",
    "Inorder traversal of a BST visits values in sorted order. Many BST questions use this.",
    "Ask if the tree can be empty, very deep, or hold duplicate and negative values."
   ],
   "related": [
    {
     "topic": "Graphs",
     "why": "A tree is a graph with no loops, so DFS and BFS carry over directly."
    },
    {
     "topic": "Tries",
     "why": "A trie is a tree where each edge is one letter of a word."
    },
    {
     "topic": "Heap / Priority Queue",
     "why": "A heap is a complete binary tree stored inside an array."
    }
   ]
  }
 },
 "Tries": {
  "blurb": "A trie is a tree that stores words letter by letter, so words with the same beginning share the same path. It answers 'does any word start with this?' quickly.",
  "analogy": "A phone's autocomplete: each letter you type narrows down the words that can still follow.",
  "signals": [
   "Many lookups by prefix, or 'starts with' questions",
   "A dictionary of words is checked against many positions of a text or grid",
   "A search must stop early once no word can match",
   "Compare numbers bit by bit from the highest bit down"
  ],
  "avoid": [
   "You only check whole words, never prefixes: a hash set is simpler",
   "There is a single pattern to find in a text: use plain string search"
  ],
  "groups": [
   {
    "name": "Trie basics",
    "note": "Store words one letter per node and walk down the nodes to look a word or prefix up.",
    "ids": [
     "trie",
     "replace-words",
     "design-add-and-search-words-data-structure"
    ]
   },
   {
    "name": "Trie guides a search",
    "note": "A bigger search walks the trie one step at a time, and the trie says which next step can still lead to an answer.",
    "ids": [
     "maximum-xor-of-two-numbers-in-an-array",
     "word-search-ii"
    ]
   }
  ],
  "guide": {
   "choose": [
    {
     "if": "Insert words, then look up whole words, prefixes or patterns with a wildcard",
     "then": "Trie basics"
    },
    {
     "if": "A search over a grid or over the bits of numbers must drop, at every step, the choices that no stored word or number can match",
     "then": "Trie guides a search"
    }
   ],
   "templates": [
    {
     "name": "Trie insert and walk",
     "use": "Store a set of lowercase words, then check whole words or prefixes letter by letter.",
     "java": [
      "class Node {",
      "    Node[] next = new Node[26]; // one slot per letter",
      "    boolean end;                // a word stops here",
      "}",
      "",
      "Node root = new Node();",
      "void insert(String word) {",
      "    Node cur = root;",
      "    for (char ch : word.toCharArray()) {",
      "        int i = ch - 'a';",
      "        if (cur.next[i] == null) cur.next[i] = new Node();",
      "        cur = cur.next[i];",
      "    }",
      "    cur.end = true;",
      "}",
      "",
      "Node walk(String s) { // null if nothing starts with s",
      "    Node cur = root;",
      "    for (int i = 0; i < s.length() && cur != null; i++)",
      "        cur = cur.next[s.charAt(i) - 'a'];",
      "    return cur; // whole word only if cur.end is true",
      "}"
     ],
     "cost": "O(L) time per word of length L, O(total letters) space",
     "python": [
      "class Node:",
      "    def __init__(self):",
      "        self.next = [None] * 26  # one slot per letter",
      "        self.end = False         # a word stops here",
      "",
      "root = Node()",
      "",
      "def insert(word: str) -> None:",
      "    cur = root",
      "    for ch in word:",
      "        i = ord(ch) - ord(\"a\")",
      "        if cur.next[i] is None:",
      "            cur.next[i] = Node()",
      "        cur = cur.next[i]",
      "    cur.end = True",
      "",
      "def walk(s: str) -> Node | None:  # None if nothing starts with s",
      "    cur = root",
      "    for ch in s:",
      "        if cur is None:",
      "            break",
      "        cur = cur.next[ord(ch) - ord(\"a\")]",
      "    return cur  # whole word only if cur.end is True"
     ]
    },
    {
     "name": "Trie guided grid search",
     "use": "Search a grid for many words at once, using the Node class above to stop dead paths early.",
     "java": [
      "void dfs(char[][] g, int r, int c, Node node) {",
      "    if (r < 0 || c < 0 || r == g.length) return;",
      "    if (c == g[0].length || g[r][c] == '#') return;",
      "    char ch = g[r][c];",
      "    Node child = node.next[ch - 'a'];",
      "    if (child == null) return; // no word continues here",
      "    if (child.end) {",
      "        // problem rule: record the word found here",
      "        child.end = false; // do not report it twice",
      "    }",
      "    g[r][c] = '#'; // mark the cell as used on this path",
      "    dfs(g, r + 1, c, child);",
      "    dfs(g, r - 1, c, child);",
      "    dfs(g, r, c + 1, child);",
      "    dfs(g, r, c - 1, child);",
      "    g[r][c] = ch; // undo the mark for other paths",
      "}"
     ],
     "cost": "O(cells * 4^L) time worst case, O(L) stack for word length L",
     "python": [
      "def dfs(g: list[list[str]], r: int, c: int, node: Node) -> None:",
      "    if r < 0 or c < 0 or r == len(g):",
      "        return",
      "    if c == len(g[0]) or g[r][c] == \"#\":",
      "        return",
      "    ch = g[r][c]",
      "    child = node.next[ord(ch) - ord(\"a\")]",
      "    if child is None:",
      "        return  # no word continues here",
      "    if child.end:",
      "        # problem rule: record the word found here",
      "        child.end = False  # do not report it twice",
      "    g[r][c] = \"#\"  # mark the cell as used on this path",
      "    dfs(g, r + 1, c, child)",
      "    dfs(g, r - 1, c, child)",
      "    dfs(g, r, c + 1, child)",
      "    dfs(g, r, c - 1, child)",
      "    g[r][c] = ch  # undo the mark for other paths"
     ]
    }
   ],
   "mistakes": [
    {
     "slip": "Forgetting the end of word flag, so a prefix counts as a word",
     "fix": "Mark the last node of each inserted word and check that flag in search."
    },
    {
     "slip": "Restarting from the trie root for every step of a grid or string search",
     "fix": "Carry the current trie node along with the search and move one letter per step."
    },
    {
     "slip": "Reporting the same word many times in a grid search",
     "fix": {
      "Java": "Clear the end flag, or store the word in the node and set it to null, once found.",
      "Python": "Clear the end flag, or store the word in the node and set it to None, once found."
     }
    },
    {
     "slip": "Using a trie when only whole word lookups are needed",
     "fix": "Use a hash set. A trie pays off only for prefix or letter by letter checks."
    }
   ],
   "tips": [
    "State the cost per word as O(L) for word length L. It does not depend on how many words.",
    {
     "Java": "Ask about the alphabet. Lowercase letters fit an array of 26, otherwise use a map.",
     "Python": "Ask about the alphabet. A dictionary of children handles any alphabet; a list of 26 works for lowercase letters only."
    },
    "For XOR questions, treat each number as a 32 letter word of bits, highest bit first."
   ],
   "related": [
    {
     "topic": "Trees",
     "why": "A trie is a tree, and every operation is a walk from the root down."
    },
    {
     "topic": "Backtracking",
     "why": "Grid word search tries paths and undoes them, with the trie cutting dead ends."
    },
    {
     "topic": "Bit Manipulation",
     "why": "Maximum XOR builds a trie over the bits of each number."
    }
   ]
  }
 },
 "Two Pointers": {
  "blurb": "Keep two positions in a list and move them by a simple rule, so one pass does the work of a double loop. It works best on sorted data or when comparing both ends.",
  "analogy": "Two people searching a bookshelf from opposite ends and walking toward each other until they meet.",
  "signals": [
   "The array is sorted and you need a pair or triple with a target sum",
   "Compare the start and the end, as in palindromes or reversing",
   "Change the array in place using no extra memory",
   "Merge two sorted lists into one"
  ],
  "avoid": [
   "Unsorted input where order must be kept: a hash map finds pairs without sorting",
   "You need a contiguous run of items: that is a sliding window"
  ],
  "groups": [
   {
    "name": "Ends moving inward",
    "note": "Start one pointer at each end, compare or swap the two items, then step both toward the middle.",
    "ids": [
     "reverse-string",
     "valid-palindrome",
     "valid-palindrome-ii",
     "rotate-array",
     "find-k-closest-elements"
    ]
   },
   {
    "name": "Reader and writer",
    "note": "Both pointers travel the same way in one array: one reads every item, the other marks where the next kept item goes.",
    "ids": [
     "remove-duplicates-from-sorted-array",
     "move-zeroes"
    ]
   },
   {
    "name": "One pointer per list",
    "note": "Each input list has its own pointer, and each step takes the next item from whichever list the rule picks.",
    "ids": [
     "merge-strings-alternately",
     "merge-sorted-array"
    ]
   },
   {
    "name": "Sorted sum squeeze",
    "note": "On sorted data, a sum that is too small moves the left pointer up and one too big moves the right down.",
    "ids": [
     "two-sum-sorted",
     "boats-to-save-people",
     "3sum",
     "3sum-closest",
     "4sum"
    ]
   },
   {
    "name": "Shorter wall moves",
    "note": "The shorter side limits the water, so always move the pointer on the shorter side.",
    "ids": [
     "container-with-most-water",
     "trapping-rain-water"
    ]
   }
  ],
  "guide": {
   "choose": [
    {
     "if": "Compare, swap or drop the first and last items, as in a palindrome check, a reversal, or trimming a sorted list down to k items",
     "then": "Ends moving inward"
    },
    {
     "if": "Remove or keep items in place in one array while the rest stay in their original order",
     "then": "Reader and writer"
    },
    {
     "if": "Two lists or strings must be combined into one by taking items from each in turn",
     "then": "One pointer per list"
    },
    {
     "if": "Sorted input (or you may sort it) and you need a pair or triple with a target sum",
     "then": "Sorted sum squeeze"
    },
    {
     "if": "Bars or walls hold water and the lower of two sides decides how much",
     "then": "Shorter wall moves"
    }
   ],
   "templates": [
    {
     "name": "Ends moving inward",
     "use": "Sorted data or a both-ends comparison where each step can safely rule out one end.",
     "java": [
      "int[] pairWithSum(int[] sorted, int target) {",
      "    int left = 0;",
      "    int right = sorted.length - 1;",
      "    while (left < right) {",
      "        // problem-specific: the test on the two ends",
      "        int sum = sorted[left] + sorted[right];",
      "        if (sum == target) {",
      "            return new int[] {left, right};",
      "        } else if (sum < target) {",
      "            left++;  // too small: try a bigger left item",
      "        } else {",
      "            right--; // too big: try a smaller right item",
      "        }",
      "    }",
      "    return new int[0];",
      "}"
     ],
     "cost": "O(n) time, O(1) space",
     "python": [
      "def pair_with_sum(sorted_nums: list[int], target: int) -> list[int]:",
      "    left = 0",
      "    right = len(sorted_nums) - 1",
      "    while left < right:",
      "        # problem-specific: the test on the two ends",
      "        total = sorted_nums[left] + sorted_nums[right]",
      "        if total == target:",
      "            return [left, right]",
      "        elif total < target:",
      "            left += 1   # too small: try a bigger left item",
      "        else:",
      "            right -= 1  # too big: try a smaller right item",
      "    return []"
     ]
    },
    {
     "name": "Reader and writer",
     "use": "Filter or compact an array in place while keeping the surviving items in order.",
     "java": [
      "int keepWanted(int[] nums) {",
      "    int write = 0; // where the next kept item goes",
      "    for (int read = 0; read < nums.length; read++) {",
      "        // problem-specific: the rule for keeping an item",
      "        boolean keep = nums[read] != 0;",
      "        if (keep) {",
      "            nums[write] = nums[read];",
      "            write++;",
      "        }",
      "    }",
      "    return write; // how many items were kept",
      "}"
     ],
     "cost": "O(n) time, O(1) space",
     "python": [
      "def keep_wanted(nums: list[int]) -> int:",
      "    write = 0  # where the next kept item goes",
      "    for read in range(len(nums)):",
      "        # problem-specific: the rule for keeping an item",
      "        keep = nums[read] != 0",
      "        if keep:",
      "            nums[write] = nums[read]",
      "            write += 1",
      "    return write  # how many items were kept"
     ]
    }
   ],
   "mistakes": [
    {
     "slip": "Using the sum squeeze on an array that is not sorted",
     "fix": "Sort first. If the original indexes or order matter, use a hash map instead."
    },
    {
     "slip": "Letting left equal right in the loop when a pair needs two different items",
     "fix": "Stop when the pointers meet. Let them be equal only if the middle item needs handling on its own."
    },
    {
     "slip": "Returning the same triple many times in 3Sum",
     "fix": "After sorting, skip a value that equals the one before it, for the fixed item and for the left pointer."
    },
    {
     "slip": "Moving the taller wall in the water problems",
     "fix": "Move the shorter side. The taller one can only do worse if you move it, because width shrinks."
    },
    {
     "slip": "Merging two sorted arrays in place from the front and overwriting unread items",
     "fix": "Fill from the back, largest first, so every write lands in free space."
    }
   ],
   "tips": [
    "Explain why a pointer move is safe: say which pairs it rules out and why none of them can be the answer.",
    "Ask if the input is sorted and if you may change it. The answers decide between two pointers and a hash map.",
    "Trace a tiny example of 4 or 5 items aloud before coding. Most bugs here are off-by-one pointer moves."
   ],
   "related": [
    {
     "topic": "Sliding Window",
     "why": "Also two indexes, but they bound a contiguous run and both move right."
    },
    {
     "topic": "Arrays & Hashing",
     "why": "A hash map finds pairs in unsorted input when sorting is not allowed."
    },
    {
     "topic": "Linked List",
     "why": "Slow and fast pointers find a middle node or a cycle with the same idea."
    }
   ]
  }
 }
};
