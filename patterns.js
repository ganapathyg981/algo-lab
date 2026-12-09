/* The pattern behind each problem: its main technique, up to two others it also uses, and the clue in the
 * statement that points to it. Shown by learn.js once the solution is open, and matched by search. */
AlgoLab.PATTERNS = {
 "3sum": {
  "pattern": "Two pointers inward",
  "also": [
   "Sorting first"
  ],
  "spot": "All unique triples with a target sum, values not indexes: sort, fix one number, and a sorted pair search remains."
 },
 "3sum-closest": {
  "pattern": "Two pointers inward",
  "also": [
   "Sorting first"
  ],
  "spot": "Three numbers whose sum is nearest a target: after sorting, a sum too small or too big says which pointer to move."
 },
 "4sum": {
  "pattern": "Two pointers inward",
  "also": [
   "Sorting first"
  ],
  "spot": "All unique groups of four with a target sum: fix two numbers and a sorted pair search remains."
 },
 "accounts-merge": {
  "pattern": "Union-find",
  "also": [
   "Hash map lookup"
  ],
  "spot": "Records must be merged when they share any item, and merges chain through shared items."
 },
 "add-binary": {
  "pattern": "Simulation",
  "also": [
   "Math and number theory"
  ],
  "spot": "Two numbers arrive as long strings of digits and must be added without turning them into number types."
 },
 "add-two-numbers": {
  "pattern": "Dummy head merging",
  "also": [
   "Simulation"
  ],
  "spot": "Two numbers stored as digit lists, ones digit first, must be added into a new list."
 },
 "alien-dictionary": {
  "pattern": "Topological sort",
  "also": [],
  "spot": "Words are sorted by an unknown alphabet and the letter order is asked: neighbouring words give 'this letter before that' rules."
 },
 "assign-cookies": {
  "pattern": "Greedy choice",
  "also": [
   "Sorting first"
  ],
  "spot": "Match two lists one to one to serve as many as possible, where a bigger item can always replace a smaller one."
 },
 "asteroid-collision": {
  "pattern": "Stack matching",
  "also": [
   "Simulation"
  ],
  "spot": "A new item can only clash with the nearest earlier survivor, and may destroy several of them in a row."
 },
 "balanced-binary-tree": {
  "pattern": "Tree DFS (answer passed up)",
  "also": [],
  "spot": "A rule about the heights of the left and right sides must hold at every node."
 },
 "baseball-game": {
  "pattern": "Simulation",
  "also": [
   "Stack matching"
  ],
  "spot": "Every operation reads or cancels only the last one or two recorded scores."
 },
 "beautiful-arrangement": {
  "pattern": "Backtracking permutations",
  "also": [
   "Backtracking with pruning"
  ],
  "spot": "Count the orderings of 1 to n that obey a rule tying each number to its position, with n at most 15."
 },
 "best-time-to-buy-and-sell-stock": {
  "pattern": "Kadane running best",
  "also": [
   "Growing and shrinking window"
  ],
  "spot": "One buy then one later sell: for each sell day only the cheapest earlier day matters."
 },
 "best-time-to-buy-and-sell-stock-ii": {
  "pattern": "Greedy choice",
  "also": [],
  "spot": "Unlimited trades with one share held at a time: every day-to-day rise can be collected on its own."
 },
 "best-time-to-buy-and-sell-stock-iii": {
  "pattern": "DP with extra state",
  "also": [],
  "spot": "A limit of at most two trades, so you must track how far along the trades you are."
 },
 "best-time-to-buy-and-sell-stock-iv": {
  "pattern": "DP with extra state",
  "also": [],
  "spot": "A limit of at most k trades, so the state is the day plus the number of trades used."
 },
 "best-time-to-buy-and-sell-stock-with-transaction-fee": {
  "pattern": "DP with extra state",
  "also": [
   "1-D DP on a line"
  ],
  "spot": "Unlimited trades with a rule per trade, so each day you are either holding a share or not."
 },
 "binary-search": {
  "pattern": "Binary search on a sorted array",
  "also": [],
  "spot": "Sorted array, find one target, O(log n) wanted."
 },
 "binary-tree-inorder-traversal": {
  "pattern": "Tree DFS (top-down)",
  "also": [],
  "spot": "Asks for every node value with each node between its left side and its right side."
 },
 "binary-tree-maximum-path-sum": {
  "pattern": "Tree DFS (answer passed up)",
  "also": [],
  "spot": "Asks for the best sum along a path that may start and end anywhere in the tree, with negative values possible."
 },
 "binary-tree-postorder-traversal": {
  "pattern": "Tree DFS (top-down)",
  "also": [],
  "spot": "Asks for every node value with each node listed after everything below it."
 },
 "binary-tree-preorder-traversal": {
  "pattern": "Tree DFS (top-down)",
  "also": [],
  "spot": "Asks for every node value in a fixed visiting order with the node before its children."
 },
 "binary-tree-right-side-view": {
  "pattern": "Tree BFS by level",
  "also": [],
  "spot": "Asks for one node per row of the tree: the one visible from a side."
 },
 "bitwise-and-of-numbers-range": {
  "pattern": "Bit tricks",
  "also": [],
  "spot": "AND of every number in a huge range: any position that changes inside the range becomes 0, leaving the shared leading bits."
 },
 "bitwise-ors-of-subarrays": {
  "pattern": "1-D DP on a line",
  "also": [
   "Hash set membership"
  ],
  "spot": "Asks for the distinct ORs of all subarrays: OR only switches bits on, so few different values end at each index."
 },
 "boats-to-save-people": {
  "pattern": "Two pointers inward",
  "also": [
   "Sorting first",
   "Greedy choice"
  ],
  "spot": "Pair items under a weight limit, at most two per group: try the heaviest with the lightest."
 },
 "build-a-matrix-with-conditions": {
  "pattern": "Topological sort",
  "also": [],
  "spot": "Rules say 'a above b' and 'a left of b': two independent sets of before rules, one for rows and one for columns."
 },
 "burst-balloons": {
  "pattern": "Interval DP",
  "also": [],
  "spot": "Remove items from a row in the best order, where each removal's value depends on its current neighbours."
 },
 "candy": {
  "pattern": "Greedy choice",
  "also": [],
  "spot": "Each item must beat lower-rated neighbours on both sides, and the total handed out must be as small as possible."
 },
 "capacity-to-ship-packages-within-d-days": {
  "pattern": "Binary search on the answer",
  "also": [
   "Greedy choice"
  ],
  "spot": "Smallest capacity that ships everything, in order, within d days: bigger always works, and one capacity is easy to test."
 },
 "car-fleet": {
  "pattern": "Monotonic stack",
  "also": [
   "Sorting first"
  ],
  "spot": "Items move in one lane and cannot pass, so each one only matters against the one directly ahead."
 },
 "car-pooling": {
  "pattern": "Sweep line",
  "also": [
   "Prefix sums"
  ],
  "spot": "Groups get on at one point and off at a later one, and the running total must never pass a limit."
 },
 "cheapest-flights-within-k-stops": {
  "pattern": "Bellman-Ford",
  "also": [
   "Dijkstra",
   "Shortest path BFS"
  ],
  "spot": "Cheapest route with priced edges plus a limit on how many edges (stops) the route may use."
 },
 "climbing-stairs": {
  "pattern": "1-D DP on a line",
  "also": [],
  "spot": "Count the ways to reach step n when each move is one of a fixed few sizes."
 },
 "clone-graph": {
  "pattern": "Graph DFS/BFS",
  "also": [
   "Hash map lookup"
  ],
  "spot": "Asks for a deep copy of nodes that point back at each other, so you need a record from each original to its copy."
 },
 "coin-change": {
  "pattern": "Knapsack DP",
  "also": [],
  "spot": "Fewest pieces, each reusable, that add up to an exact amount, where taking the biggest first can fail."
 },
 "coin-change-ii": {
  "pattern": "Knapsack DP",
  "also": [],
  "spot": "Count the combinations of reusable coins that make an amount, where order does not matter."
 },
 "combination-sum": {
  "pattern": "Backtracking combinations",
  "also": [
   "Backtracking with pruning"
  ],
  "spot": "Asks to list every group of numbers adding up to a target, and a number may be reused any number of times."
 },
 "combination-sum-ii": {
  "pattern": "Backtracking combinations",
  "also": [
   "Sorting first",
   "Backtracking with pruning"
  ],
  "spot": "List every group that adds up to a target, each entry used once, the input has equal numbers and repeated groups are not allowed."
 },
 "combination-sum-iii": {
  "pattern": "Backtracking combinations",
  "also": [
   "Backtracking with pruning"
  ],
  "spot": "Asks for every set of exactly k different digits that adds up to a given sum."
 },
 "combination-sum-iv": {
  "pattern": "Knapsack DP",
  "also": [],
  "spot": "Count the ordered ways to reach a target with reusable numbers; only the count is asked, not the lists."
 },
 "combinations": {
  "pattern": "Backtracking combinations",
  "also": [],
  "spot": "Asks for every way to pick k items where the order of the picks does not matter."
 },
 "concatenation-of-array": {
  "pattern": "Simulation",
  "also": [],
  "spot": "The output is the input written twice, so each value's two positions follow directly from its index."
 },
 "construct-binary-tree-from-preorder-and-inorder-traversal": {
  "pattern": "Tree construction",
  "also": [
   "Hash map lookup",
   "Divide and conquer"
  ],
  "spot": "You are given two visiting orders of the same tree and must rebuild the tree."
 },
 "construct-quad-tree": {
  "pattern": "Tree construction",
  "also": [
   "Divide and conquer"
  ],
  "spot": "A square grid must become a tree where a uniform area is one node and a mixed area splits into four."
 },
 "container-with-most-water": {
  "pattern": "Two pointers inward",
  "also": [
   "Greedy choice"
  ],
  "spot": "Pick two walls to maximise width times the shorter height: start widest and drop the shorter wall."
 },
 "contains-duplicate": {
  "pattern": "Hash set membership",
  "also": [],
  "spot": "'Appears at least twice' means asking, for each value, whether it has been seen earlier."
 },
 "contains-duplicate-ii": {
  "pattern": "Fixed-size window",
  "also": [
   "Hash set membership"
  ],
  "spot": "A repeat only counts if it is within k positions, so only the last k numbers need remembering."
 },
 "continuous-subarray-sum": {
  "pattern": "Prefix sums + hash map",
  "also": [],
  "spot": "Is there a subarray of length 2 or more whose sum is a multiple of k."
 },
 "copy-list-with-random-pointer": {
  "pattern": "Hash map lookup",
  "also": [
   "Linked list pointer rewiring"
  ],
  "spot": "Deep copy nodes that hold an extra pointer to any other node, even one not copied yet."
 },
 "count-good-nodes-in-binary-tree": {
  "pattern": "Tree DFS (top-down)",
  "also": [],
  "spot": "Whether a node counts depends on the nodes above it on the path from the root."
 },
 "count-negative-numbers-in-a-sorted-matrix": {
  "pattern": "Sorted matrix staircase",
  "also": [],
  "spot": "Rows and columns are both sorted, and you must count the cells on one side of a border."
 },
 "count-of-smaller-numbers-after-self": {
  "pattern": "Merge sort counting",
  "also": [
   "Divide and conquer"
  ],
  "spot": "For each item, count the smaller items to its right: a count over pairs that are out of order."
 },
 "count-triplets-that-can-form-two-arrays-of-equal-xor": {
  "pattern": "Prefix sums",
  "also": [
   "XOR cancelling",
   "Prefix sums + hash map"
  ],
  "spot": "Two neighbouring stretches must have equal XOR, which means the whole stretch XORs to 0."
 },
 "counting-bits": {
  "pattern": "Bit tricks",
  "also": [
   "1-D DP on a line"
  ],
  "spot": "Asks for the number of 1 bits of every number from 0 to n, so earlier answers can be reused."
 },
 "course-schedule": {
  "pattern": "Topological sort",
  "also": [
   "Cycle detection"
  ],
  "spot": "Pairs say one task must come before another, and the question is whether all tasks can be finished at all."
 },
 "course-schedule-ii": {
  "pattern": "Topological sort",
  "also": [],
  "spot": "Pairs say one task must come before another, and a full valid order of the tasks is asked."
 },
 "course-schedule-iv": {
  "pattern": "Graph DFS/BFS",
  "also": [
   "Topological sort"
  ],
  "spot": "Many questions of the form 'does a lead to b, directly or through others' on a small graph: precompute every pair once."
 },
 "daily-temperatures": {
  "pattern": "Monotonic stack",
  "also": [],
  "spot": "For each day, how many days until a larger value appears."
 },
 "decode-string": {
  "pattern": "Stack matching",
  "also": [],
  "spot": "Nested brackets with a repeat count: the inner group must be finished before the outer one continues."
 },
 "decode-ways": {
  "pattern": "1-D DP on a line",
  "also": [],
  "spot": "Count the ways to cut a digit string into pieces of one or two characters."
 },
 "decode-xored-permutation": {
  "pattern": "XOR cancelling",
  "also": [],
  "spot": "You get the XOR of each pair of neighbours of a hidden ordering of 1 to n, so the XOR of all hidden numbers is known."
 },
 "delete-leaves-with-a-given-value": {
  "pattern": "Tree DFS (answer passed up)",
  "also": [],
  "spot": "Removing a leaf can turn its parent into a new leaf, so children must be settled before their parent."
 },
 "delete-node-in-a-bst": {
  "pattern": "Binary search tree property",
  "also": [],
  "spot": "A value must be removed from a binary search tree while the ordering rule stays true."
 },
 "design-add-and-search-words-data-structure": {
  "pattern": "Trie",
  "also": [
   "Backtracking with pruning",
   "Design / data structure"
  ],
  "spot": "Stored words are searched with a pattern where a dot can stand for any one letter."
 },
 "design-circular-queue": {
  "pattern": "Design / data structure",
  "also": [
   "Queue simulation"
  ],
  "spot": "A fixed-size queue where slots freed at the front must be reused: indexes wrap around with % k."
 },
 "design-hashmap": {
  "pattern": "Design / data structure",
  "also": [
   "Hash map lookup"
  ],
  "spot": {
   "Java": "Asks you to build a map with put, get and remove without using the built-in class.",
   "Python": "Asks you to build a map with put, get and remove without using the built-in dict."
  }
 },
 "design-hashset": {
  "pattern": "Design / data structure",
  "also": [
   "Hash set membership"
  ],
  "spot": {
   "Java": "Asks you to build a set with add, remove and contains without using the built-in class.",
   "Python": "Asks you to build a set with add, remove and contains without using the built-in set."
  }
 },
 "design-twitter": {
  "pattern": "K-way merge",
  "also": [
   "Design / data structure",
   "Hash map lookup"
  ],
  "spot": "Each person has their own time-ordered list and you need the newest few items across several lists."
 },
 "detect-squares": {
  "pattern": "Geometry with hashing",
  "also": [
   "Frequency counting",
   "Design / data structure"
  ],
  "spot": "Points are added over time, duplicates count, and a query asks how many axis-aligned squares include a given point."
 },
 "diameter-of-binary-tree": {
  "pattern": "Tree DFS (answer passed up)",
  "also": [],
  "spot": "Asks for the longest path between any two nodes, which may bend at any node, not only the root."
 },
 "dijkstra": {
  "pattern": "Dijkstra",
  "also": [],
  "spot": "Roads have different non-negative lengths and the shortest route from one start is asked."
 },
 "distinct-subsequences": {
  "pattern": "DP over two strings",
  "also": [],
  "spot": "Count the ways one string appears inside another as a subsequence."
 },
 "divide-array-in-sets-of-k-consecutive-numbers": {
  "pattern": "Sorted set / ordered map",
  "also": [
   "Greedy choice",
   "Frequency counting"
  ],
  "spot": "Split all numbers into sets of k consecutive values; the smallest number left must start a set."
 },
 "divide-two-integers": {
  "pattern": "Bit tricks",
  "also": [
   "Math and number theory"
  ],
  "spot": "Divide without *, / or %: only subtraction and doubling by a left shift are left."
 },
 "dota2-senate": {
  "pattern": "Queue simulation",
  "also": [
   "Greedy choice"
  ],
  "spot": "Players act in turn, round after round, and each removes one opponent; the best victim is the opponent who acts next."
 },
 "edit-distance": {
  "pattern": "DP over two strings",
  "also": [],
  "spot": "Fewest insert, delete or replace steps to turn one string into another."
 },
 "employee-free-time": {
  "pattern": "Interval sorting and merging",
  "also": [
   "Sweep line"
  ],
  "spot": "Asks for the gaps that no range covers, across several people's lists of busy ranges."
 },
 "encode-and-decode-strings": {
  "pattern": "Simulation",
  "also": [
   "Design / data structure"
  ],
  "spot": "Strings may contain any character, so no separator is safe; writing each length in front removes the need for one."
 },
 "evaluate-division": {
  "pattern": "Graph DFS/BFS",
  "also": [
   "Union-find"
  ],
  "spot": "Known ratios between pairs of names and questions about other pairs: ratios chain, so a route between two names gives the answer."
 },
 "evaluate-reverse-polish-notation": {
  "pattern": "Stack matching",
  "also": [],
  "spot": "Each operator comes after its two numbers and applies to the two most recent values."
 },
 "excel-sheet-column-title": {
  "pattern": "Math and number theory",
  "also": [],
  "spot": "Names run A to Z, then AA, AB: a number system with 26 symbols and no zero."
 },
 "extra-characters-in-a-string": {
  "pattern": "1-D DP on a line",
  "also": [
   "Trie",
   "Hash set membership"
  ],
  "spot": "Cut a string into dictionary words with the fewest letters left over; the best result from position i onward does not depend on what came before."
 },
 "falling-squares": {
  "pattern": "Segment tree",
  "also": [
   "Coordinate compression",
   "Lazy propagation"
  ],
  "spot": "Each drop needs the maximum over a stretch of a huge line, then overwrites that whole stretch with one new value."
 },
 "find-all-anagrams-in-a-string": {
  "pattern": "Fixed-size window",
  "also": [
   "Frequency counting"
  ],
  "spot": "Every start index of a rearrangement of p: every stretch of length p must be compared by letter counts."
 },
 "find-critical-and-pseudo-critical-edges-in-minimum-spanning-tree": {
  "pattern": "Minimum spanning tree",
  "also": [
   "Union-find"
  ],
  "spot": "Asks which edges appear in every cheapest spanning tree and which in only some: rebuild the tree with each edge banned or forced."
 },
 "find-first-and-last-position-of-element-in-sorted-array": {
  "pattern": "Binary search on a sorted array",
  "also": [],
  "spot": "Sorted array with repeats: where does the run of the target start and end, in O(log n)."
 },
 "find-in-mountain-array": {
  "pattern": "Binary search on a rotated or mountain array",
  "also": [],
  "spot": "Find a target in a rise-then-fall array when the number of reads is limited."
 },
 "find-k-closest-elements": {
  "pattern": "Two pointers inward",
  "also": [
   "Binary search on a sorted array"
  ],
  "spot": "Sorted array and the k answers must be neighbours, so the farthest candidate is always at one end."
 },
 "find-median-from-data-stream": {
  "pattern": "Two heaps",
  "also": [
   "Design / data structure"
  ],
  "spot": "Numbers arrive one at a time and the middle value is asked after each."
 },
 "find-minimum-in-rotated-sorted-array": {
  "pattern": "Binary search on a rotated or mountain array",
  "also": [],
  "spot": "A sorted array was rotated and you need its smallest value in O(log n)."
 },
 "find-peak-element": {
  "pattern": "Binary search on a rotated or mountain array",
  "also": [],
  "spot": "Any element larger than both neighbours, O(log n), in an unsorted array whose ends count as minus infinity."
 },
 "find-the-duplicate-number": {
  "pattern": "Cycle detection",
  "also": [
   "Slow and fast pointers"
  ],
  "spot": "n + 1 values all between 1 and n, array may not be changed, O(1) memory: each value can be read as a next index."
 },
 "find-the-town-judge": {
  "pattern": "Frequency counting",
  "also": [],
  "spot": "Pairs [a, b] mean a points at b, and the answer is the one node with a special number of arrows in and out."
 },
 "first-bad-version": {
  "pattern": "Binary search on a sorted array",
  "also": [
   "Binary search on the answer"
  ],
  "spot": {
   "Java": "Answers to a yes/no call go false, false, then true forever, and you want the first true.",
   "Python": "Answers to a yes/no call go False, False, then True forever, and you want the first True."
  }
 },
 "first-missing-positive": {
  "pattern": "In-place partitioning",
  "also": [
   "Hash set membership"
  ],
  "spot": "Smallest missing positive in O(n) time and O(1) space: the answer is in 1..n+1, so indexes can act as slots."
 },
 "fruit-into-baskets": {
  "pattern": "Growing and shrinking window",
  "also": [
   "Frequency counting"
  ],
  "spot": "Longest contiguous stretch with at most two different values."
 },
 "gas-station": {
  "pattern": "Kadane running best",
  "also": [
   "Greedy choice"
  ],
  "spot": "Circular route with a gain and a cost at each stop; asks for a start from which the running tank never goes negative."
 },
 "generate-parentheses": {
  "pattern": "Backtracking with pruning",
  "also": [],
  "spot": "Asks to list every valid string of a given length, and a simple count tells when the next character is still legal."
 },
 "graph-valid-tree": {
  "pattern": "Graph DFS/BFS",
  "also": [
   "Union-find"
  ],
  "spot": "n nodes and an edge list, asked if they form a tree: one piece and no loop, which means exactly n - 1 edges."
 },
 "greatest-common-divisor-of-strings": {
  "pattern": "Math and number theory",
  "also": [],
  "spot": "Asks for the longest block that both strings are whole repeats of, which depends on a common divisor of the lengths."
 },
 "greatest-common-divisor-traversal": {
  "pattern": "Union-find",
  "also": [
   "Math and number theory"
  ],
  "spot": "Asks whether everything is reachable from everything, where two items are linked when they share a property (a prime factor)."
 },
 "group-anagrams": {
  "pattern": "Hash map lookup",
  "also": [
   "Sorting first",
   "Frequency counting"
  ],
  "spot": "Items must be grouped by a shared property: turn that property into a key that is identical for the whole group."
 },
 "guess-number-higher-or-lower": {
  "pattern": "Binary search on a sorted array",
  "also": [
   "Binary search on the answer"
  ],
  "spot": "A hidden number in 1..n, and each guess is answered with higher, lower or correct."
 },
 "hamming-distance": {
  "pattern": "Bit tricks",
  "also": [
   "Bit by bit counting"
  ],
  "spot": "Asks in how many bit positions two numbers differ: one operation marks the differences, then count the 1s."
 },
 "hand-of-straights": {
  "pattern": "Sorted set / ordered map",
  "also": [
   "Greedy choice",
   "Frequency counting"
  ],
  "spot": "Split all numbers into groups of consecutive values; the smallest number left can only be the start of a group."
 },
 "happy-number": {
  "pattern": "Cycle detection",
  "also": [
   "Hash set membership",
   "Math and number theory"
  ],
  "spot": "A rule is applied to a number again and again, and the process may loop forever instead of stopping."
 },
 "house-robber": {
  "pattern": "1-D DP on a line",
  "also": [],
  "spot": "Pick items from a row for the largest total, but never two that sit next to each other."
 },
 "house-robber-ii": {
  "pattern": "1-D DP on a line",
  "also": [],
  "spot": "The no-two-neighbours rule again, but the row is a circle, so first and last also touch."
 },
 "house-robber-iii": {
  "pattern": "Tree DFS (answer passed up)",
  "also": [
   "DP with extra state"
  ],
  "spot": "Pick nodes for the best total, but a picked node forbids picking its parent and children."
 },
 "implement-queue-using-stacks": {
  "pattern": "Stack-based design",
  "also": [
   "Queue simulation"
  ],
  "spot": "Build a first-in, first-out class when only last-in, first-out stacks are allowed."
 },
 "implement-stack-using-queues": {
  "pattern": "Stack-based design",
  "also": [
   "Queue simulation"
  ],
  "spot": "Build a last-in, first-out class when only first-in, first-out queues are allowed."
 },
 "insert-greatest-common-divisors-in-linked-list": {
  "pattern": "Math and number theory",
  "also": [
   "Linked list pointer rewiring"
  ],
  "spot": "The statement names the greatest common divisor directly and asks to insert it between neighbouring nodes."
 },
 "insert-interval": {
  "pattern": "Interval sorting and merging",
  "also": [],
  "spot": "One new range goes into a list that is already sorted and free of overlaps."
 },
 "insert-into-a-binary-search-tree": {
  "pattern": "Binary search tree property",
  "also": [],
  "spot": "The tree is a binary search tree and a value must be added while keeping smaller left, larger right."
 },
 "integer-break": {
  "pattern": "1-D DP on a line",
  "also": [
   "Knapsack DP",
   "Math and number theory"
  ],
  "spot": "Split a number into parts for the best product; what is left after the first part is a smaller copy of the problem."
 },
 "interleaving-string": {
  "pattern": "DP over two strings",
  "also": [],
  "spot": "Is a third string a weave of two others, each keeping its own letter order?"
 },
 "invert-binary-tree": {
  "pattern": "Tree DFS (top-down)",
  "also": [],
  "spot": "The same small change (swap left and right) must happen at every node of the tree."
 },
 "ipo": {
  "pattern": "Heap greedy",
  "also": [
   "Two heaps"
  ],
  "spot": "Each pick needs a minimum amount to unlock it, and every pick raises what you can afford next."
 },
 "is-graph-bipartite": {
  "pattern": "Graph DFS/BFS",
  "also": [
   "Union-find"
  ],
  "spot": "Asks to split nodes into two sides so every edge crosses between them: one choice forces all neighbours."
 },
 "island-perimeter": {
  "pattern": "Matrix index manipulation",
  "also": [],
  "spot": "A grid with one island and a question about its outline: each land cell can be judged alone by looking at its four neighbours."
 },
 "jump-game": {
  "pattern": "Farthest reach greedy",
  "also": [],
  "spot": "Each number is the longest jump from its index, and the question is only whether the end can be reached."
 },
 "jump-game-ii": {
  "pattern": "Farthest reach greedy",
  "also": [
   "Shortest path BFS"
  ],
  "spot": "Same jumps as Jump Game, but asks for the fewest jumps to reach the end."
 },
 "jump-game-vii": {
  "pattern": "Farthest reach greedy",
  "also": [
   "Graph DFS/BFS"
  ],
  "spot": "Each jump has a smallest and largest length, so landing ranges of nearby indices overlap and must not be scanned twice."
 },
 "k-closest-points-to-origin": {
  "pattern": "Heap top-k",
  "also": [],
  "spot": "Asks for the k best items by some score (distance), in any order."
 },
 "koko-eating-bananas": {
  "pattern": "Binary search on the answer",
  "also": [],
  "spot": "Smallest speed that finishes in h hours: a faster speed never hurts, and one speed is easy to test."
 },
 "kth-happy-string": {
  "pattern": "Backtracking with pruning",
  "also": [],
  "spot": "Asks for the k-th string in dictionary order among strings built from a few letters under a neighbour rule."
 },
 "kth-largest": {
  "pattern": "Heap top-k",
  "also": [
   "Quickselect"
  ],
  "spot": "Asks for the kth largest value of an unsorted array, not the full sorted order."
 },
 "kth-largest-element-in-a-stream": {
  "pattern": "Heap top-k",
  "also": [
   "Design / data structure"
  ],
  "spot": "Numbers keep arriving and after each one you must report the kth largest so far."
 },
 "kth-smallest-element-in-a-bst": {
  "pattern": "Binary search tree property",
  "also": [
   "Tree DFS (top-down)"
  ],
  "spot": "Asks for a value by its sorted position in a binary search tree, which an inorder walk visits in sorted order."
 },
 "kth-smallest-element-in-a-sorted-matrix": {
  "pattern": "Binary search on the answer",
  "also": [
   "Sorted matrix staircase"
  ],
  "spot": "Kth smallest in a grid with sorted rows and columns: counting cells at or below a value is a cheap staircase walk."
 },
 "largest-rectangle-in-histogram": {
  "pattern": "Monotonic stack",
  "also": [],
  "spot": "Biggest rectangle under a row of bars: each bar stretches until a shorter bar on each side."
 },
 "last-stone-weight": {
  "pattern": "Heap greedy",
  "also": [
   "Simulation"
  ],
  "spot": "Each round needs the two largest items, and a leftover goes back into the pile."
 },
 "last-stone-weight-ii": {
  "pattern": "Knapsack DP",
  "also": [],
  "spot": "Smallest leftover after pairwise smashing, which means: split the numbers into two piles as equal as possible."
 },
 "lcs": {
  "pattern": "DP over two strings",
  "also": [],
  "spot": "Two strings, and the longest sequence of letters found in both in the same order, gaps allowed."
 },
 "lemonade-change": {
  "pattern": "Greedy choice",
  "also": [
   "Simulation"
  ],
  "spot": "Customers come in a fixed order and only one case offers a choice, where one option keeps the more useful bills."
 },
 "letter-combinations-of-a-phone-number": {
  "pattern": "Backtracking combinations",
  "also": [],
  "spot": "Pick one option per position and list every result, where the number of positions depends on the input."
 },
 "level-order": {
  "pattern": "Tree BFS by level",
  "also": [],
  "spot": "The answer is grouped row by row, from the top of the tree down."
 },
 "lfu-cache": {
  "pattern": "Hash map + linked list design",
  "also": [
   "Frequency counting"
  ],
  "spot": "A cache must drop the least often used key, oldest first on ties, in O(1)."
 },
 "linked-list-cycle": {
  "pattern": "Cycle detection",
  "also": [
   "Slow and fast pointers"
  ],
  "spot": "Does the chain loop back on itself, using O(1) extra memory."
 },
 "linked-list-cycle-ii": {
  "pattern": "Cycle detection",
  "also": [
   "Slow and fast pointers"
  ],
  "spot": "Return the node where the loop begins, with O(1) extra memory."
 },
 "longest-common-prefix": {
  "pattern": "Simulation",
  "also": [],
  "spot": "Shared starting letters of all words: compare the same letter position across every word until one differs."
 },
 "longest-consecutive-sequence": {
  "pattern": "Hash set membership",
  "also": [],
  "spot": "Unsorted numbers, O(n) time required, and the question keeps asking 'is x + 1 present?'."
 },
 "longest-happy-string": {
  "pattern": "Heap greedy",
  "also": [
   "Greedy choice"
  ],
  "spot": "Build the longest string from limited letter counts with a limit on how many equal letters may sit in a row."
 },
 "longest-increasing-path": {
  "pattern": "Memoised DFS",
  "also": [
   "Grid DP",
   "Topological sort"
  ],
  "spot": "Longest path in a grid in four directions, but only onto larger values, so paths can never loop."
 },
 "longest-increasing-subsequence": {
  "pattern": "1-D DP on a line",
  "also": [
   "Binary search on a sorted array"
  ],
  "spot": "Longest subsequence (gaps allowed) with an order rule, so the best chain ending at i may continue from any earlier index."
 },
 "longest-palindromic-subsequence": {
  "pattern": "Interval DP",
  "also": [],
  "spot": "Longest palindrome with gaps allowed; the two end letters of a stretch decide, then a shorter stretch is left."
 },
 "longest-palindromic-substring": {
  "pattern": "Palindrome expansion",
  "also": [],
  "spot": "Longest contiguous piece that reads the same both ways; grow it outwards from its middle."
 },
 "longest-repeating-character-replacement": {
  "pattern": "Growing and shrinking window",
  "also": [
   "Frequency counting"
  ],
  "spot": "Longest stretch that becomes one letter after at most k changes: length minus the most common letter must stay within k."
 },
 "longest-turbulent-subarray": {
  "pattern": "Kadane running best",
  "also": [],
  "spot": "Asks for the longest block of neighbours whose steps keep alternating up and down."
 },
 "longest-unique-substring": {
  "pattern": "Growing and shrinking window",
  "also": [
   "Hash map lookup"
  ],
  "spot": "Longest contiguous stretch with no repeated character."
 },
 "lowest-common-ancestor-of-a-binary-search-tree": {
  "pattern": "Binary search tree property",
  "also": [],
  "spot": "Common ancestor is asked in a binary search tree, so values alone say which side each node is on."
 },
 "lowest-common-ancestor-of-a-binary-tree": {
  "pattern": "Tree DFS (answer passed up)",
  "also": [],
  "spot": "Asks for the deepest node above two given nodes in a tree whose values give no direction."
 },
 "lru-cache": {
  "pattern": "Hash map + linked list design",
  "also": [],
  "spot": "A size-limited cache must find a key and drop the least recently used one, both in O(1)."
 },
 "magnetic-force-between-two-balls": {
  "pattern": "Binary search on the answer",
  "also": [
   "Sorting first",
   "Greedy choice"
  ],
  "spot": "Make the smallest gap as large as possible: for a chosen gap, a greedy walk tells whether m items fit."
 },
 "majority-element": {
  "pattern": "Boyer-Moore voting",
  "also": [
   "Frequency counting"
  ],
  "spot": "One value is promised to fill more than half the list, and O(1) extra memory is wanted."
 },
 "majority-element-ii": {
  "pattern": "Boyer-Moore voting",
  "also": [
   "Frequency counting"
  ],
  "spot": "'More than n/3 times' allows at most two winners, and O(1) extra memory is wanted."
 },
 "matchsticks-to-square": {
  "pattern": "Backtracking with pruning",
  "also": [
   "Sorting first"
  ],
  "spot": "Every stick must be used once to form four equal sides, and there are at most 15 sticks."
 },
 "max-area-of-island": {
  "pattern": "Grid DFS/BFS flood fill",
  "also": [],
  "spot": "A grid of land and water asks for the size of the biggest group of touching land cells."
 },
 "max-sum-of-rectangle-no-larger-than-k": {
  "pattern": "Sorted set / ordered map",
  "also": [
   "Prefix sums"
  ],
  "spot": "Largest subarray or rectangle sum that is at most k: needs the nearest earlier running total, not an exact one."
 },
 "maximal-rectangle": {
  "pattern": "Monotonic stack",
  "also": [],
  "spot": "Largest all-1 rectangle in a 0/1 grid: each row is the ground of a histogram."
 },
 "maximum-average-subarray-i": {
  "pattern": "Fixed-size window",
  "also": [],
  "spot": "Best stretch of exactly k neighbouring numbers: neighbouring stretches differ by one number in and one out."
 },
 "maximum-depth-of-binary-tree": {
  "pattern": "Tree DFS (answer passed up)",
  "also": [],
  "spot": "Asks for one number about the whole tree (its depth) that each node can work out from its two children's numbers."
 },
 "maximum-frequency-stack": {
  "pattern": "Stack-based design",
  "also": [
   "Frequency counting"
  ],
  "spot": "A stack class whose pop removes the most frequent value, newest first on ties."
 },
 "maximum-product-of-word-lengths": {
  "pattern": "Bitmask as a set",
  "also": [],
  "spot": {
   "Java": "Pairs of words must share no letter: only which of the 26 letters a word contains matters, and 26 fits in one int.",
   "Python": "Pairs of words must share no letter: only which of the 26 letters a word contains matters, and 26 bits fit in one whole number."
  }
 },
 "maximum-product-subarray": {
  "pattern": "Kadane running best",
  "also": [
   "DP with extra state"
  ],
  "spot": "Best contiguous run under multiplication, where a negative number can turn the worst run into the best."
 },
 "maximum-size-subarray-sum-equals-k": {
  "pattern": "Prefix sums + hash map",
  "also": [],
  "spot": "Longest subarray with sum exactly k when the numbers may be negative."
 },
 "maximum-subarray": {
  "pattern": "Kadane running best",
  "also": [],
  "spot": "Asks for the largest sum of a block of neighbouring numbers, with negative numbers present."
 },
 "maximum-sum-circular-subarray": {
  "pattern": "Kadane running best",
  "also": [],
  "spot": "Largest block sum, but the list is a circle, so a block may wrap from the end to the start."
 },
 "maximum-xor-of-two-numbers-in-an-array": {
  "pattern": "Trie",
  "also": [
   "Bit by bit counting",
   "Greedy choice"
  ],
  "spot": "Asks for the best XOR of any pair, where winning a higher bit matters more than all lower bits."
 },
 "median-of-two-sorted-arrays": {
  "pattern": "Binary search on a sorted array",
  "also": [],
  "spot": "Median of two sorted arrays in O(log(m + n)), so merging is not allowed."
 },
 "meeting-rooms": {
  "pattern": "Interval sorting and merging",
  "also": [
   "Sorting first"
  ],
  "spot": "Asks whether any two [start, end] ranges in a list clash."
 },
 "meeting-rooms-ii": {
  "pattern": "Sweep line",
  "also": [
   "Sorting first"
  ],
  "spot": "Asks for the largest number of ranges that are running at the same moment."
 },
 "meeting-rooms-iii": {
  "pattern": "Two heaps",
  "also": [
   "Simulation",
   "Sorting first"
  ],
  "spot": "Meetings are given rooms by rule: lowest free room number, or else wait for the room that frees first."
 },
 "merge-intervals": {
  "pattern": "Interval sorting and merging",
  "also": [
   "Sorting first"
  ],
  "spot": "Asks to join every group of overlapping ranges into one."
 },
 "merge-k-sorted-lists": {
  "pattern": "K-way merge",
  "also": [
   "Dummy head merging"
  ],
  "spot": "k sorted lists to merge: the next node is always the smallest of k front nodes."
 },
 "merge-sorted-array": {
  "pattern": "Reader and writer pointers",
  "also": [],
  "spot": "Two sorted lists merged into the first one, which has spare room at its end: write from the back."
 },
 "merge-strings-alternately": {
  "pattern": "Simulation",
  "also": [
   "Reader and writer pointers"
  ],
  "spot": "Two inputs are consumed in turn, so each needs its own position marker."
 },
 "merge-triplets-to-form-target-triplet": {
  "pattern": "Greedy choice",
  "also": [],
  "spot": "Merging takes the larger value at each position, so values can only go up and anything above the target is unusable."
 },
 "merge-two-sorted-lists": {
  "pattern": "Dummy head merging",
  "also": [],
  "spot": "Two sorted lists must become one sorted list built from the same nodes."
 },
 "middle-of-the-linked-list": {
  "pattern": "Slow and fast pointers",
  "also": [],
  "spot": "Find the middle of a list in one pass, without knowing its length."
 },
 "min-cost-climbing-stairs": {
  "pattern": "1-D DP on a line",
  "also": [],
  "spot": "Cheapest way to reach the end when each move comes from one of the last two positions."
 },
 "min-cost-to-connect-all-points": {
  "pattern": "Minimum spanning tree",
  "also": [
   "Heap greedy",
   "Union-find"
  ],
  "spot": "Connect every point to all the others with the smallest total link cost."
 },
 "min-stack": {
  "pattern": "Stack-based design",
  "also": [],
  "spot": "A stack class must also report its smallest value in O(1), even after pops."
 },
 "minimized-maximum-of-products-distributed-to-any-store": {
  "pattern": "Binary search on the answer",
  "also": [],
  "spot": "Make the largest share as small as possible: for a given cap it is easy to count the stores needed."
 },
 "minimum-add-to-make-parentheses-valid": {
  "pattern": "Greedy choice",
  "also": [
   "Stack matching"
  ],
  "spot": "Only one kind of bracket and only a number is asked, so a counter of open brackets replaces the stack."
 },
 "minimum-array-end": {
  "pattern": "Bit tricks",
  "also": [
   "Bit by bit counting"
  ],
  "spot": "Increasing numbers whose AND must equal x: the 1 bits of x are fixed, and only its 0 positions are free to count upward."
 },
 "minimum-cost-tree-from-leaf-values": {
  "pattern": "Interval DP",
  "also": [
   "Monotonic stack"
  ],
  "spot": "A row must be merged or cut into a tree in order, and the cost depends on where each stretch is cut in two."
 },
 "minimum-flips-to-make-a-or-b-equal-to-c": {
  "pattern": "Bit by bit counting",
  "also": [],
  "spot": "A bitwise OR must hit a target with the fewest single-bit flips: each bit position can be fixed on its own."
 },
 "minimum-height-trees": {
  "pattern": "Topological sort",
  "also": [
   "Tree BFS by level"
  ],
  "spot": "Asks for the root that makes a tree shortest: that is the middle of the tree, found by peeling leaves layer by layer."
 },
 "minimum-interval-to-include-each-query": {
  "pattern": "Heap greedy",
  "also": [
   "Sorting first"
  ],
  "spot": "Many point queries each ask for the best (smallest) range that contains the point."
 },
 "minimum-limit-of-balls-in-a-bag": {
  "pattern": "Binary search on the answer",
  "also": [],
  "spot": "Make the largest bag as small as possible with a limited number of splits: for a given limit the splits are easy to count."
 },
 "minimum-number-of-arrows-to-burst-balloons": {
  "pattern": "Interval sorting and merging",
  "also": [
   "Greedy choice"
  ],
  "spot": "Asks for the fewest points so that every range contains at least one of them."
 },
 "minimum-path-sum": {
  "pattern": "Grid DP",
  "also": [],
  "spot": "Cheapest route across a grid of costs, stepping only right or down."
 },
 "minimum-size-subarray-sum": {
  "pattern": "Growing and shrinking window",
  "also": [],
  "spot": "Shortest contiguous stretch with sum at least a target, and all numbers are positive."
 },
 "minimum-window-substring": {
  "pattern": "Growing and shrinking window",
  "also": [
   "Frequency counting"
  ],
  "spot": "Shortest stretch of one string that contains every character of another, repeats included."
 },
 "missing-number": {
  "pattern": "XOR cancelling",
  "also": [
   "Math and number theory"
  ],
  "spot": "n different numbers from the range 0 to n with exactly one missing: indexes and values almost pair up."
 },
 "move-zeroes": {
  "pattern": "Reader and writer pointers",
  "also": [
   "In-place partitioning"
  ],
  "spot": "Move some items to the end in place while the others keep their order."
 },
 "multiply-strings": {
  "pattern": "Math and number theory",
  "also": [
   "Simulation"
  ],
  "spot": {
   "Java": "Two numbers arrive as strings too long for any number type, and converting them is not allowed.",
   "Python": "Two numbers arrive as strings, and converting them to numbers is not allowed."
  }
 },
 "my-calendar-i": {
  "pattern": "Design / data structure",
  "also": [
   "Simulation"
  ],
  "spot": "Bookings arrive one at a time and a booking that clashes with an accepted one must be refused."
 },
 "my-calendar-ii": {
  "pattern": "Design / data structure",
  "also": [
   "Simulation"
  ],
  "spot": "Bookings arrive one at a time; two may share time, but a third on the same moment must be refused."
 },
 "my-calendar-iii": {
  "pattern": "Sweep line",
  "also": [
   "Sorted set / ordered map",
   "Design / data structure"
  ],
  "spot": "After every new booking, asks for the largest number of events that share a moment."
 },
 "n-queens": {
  "pattern": "Backtracking on a board",
  "also": [],
  "spot": "Place pieces on a board so that no two share a row, column or diagonal, and return the boards."
 },
 "n-queens-ii": {
  "pattern": "Backtracking on a board",
  "also": [],
  "spot": "Same board rules as N-Queens, but only the number of valid boards is asked."
 },
 "next-greater-element-i": {
  "pattern": "Monotonic stack",
  "also": [
   "Hash map lookup"
  ],
  "spot": "For each value, find the first larger value to its right."
 },
 "next-greater-element-ii": {
  "pattern": "Monotonic stack",
  "also": [],
  "spot": "First larger value to the right for every item, in an array that wraps around."
 },
 "non-overlapping-intervals": {
  "pattern": "Interval sorting and merging",
  "also": [
   "Greedy choice",
   "Sorting first"
  ],
  "spot": "Asks for the fewest ranges to remove, which is the same as keeping as many non-clashing ranges as possible."
 },
 "number-of-1-bits": {
  "pattern": "Bit tricks",
  "also": [
   "Bit by bit counting"
  ],
  "spot": "Asks how many 1s a number has in binary."
 },
 "number-of-connected-components-in-an-undirected-graph": {
  "pattern": "Union-find",
  "also": [
   "Graph DFS/BFS"
  ],
  "spot": "n nodes and an edge list, asked how many separate groups there are."
 },
 "number-of-islands": {
  "pattern": "Grid DFS/BFS flood fill",
  "also": [
   "Union-find"
  ],
  "spot": "A grid of land and water asks how many separate groups of touching land cells exist."
 },
 "number-of-islands-ii": {
  "pattern": "Union-find",
  "also": [],
  "spot": "Land is added one cell at a time and the number of groups is asked after every addition."
 },
 "ones-and-zeroes": {
  "pattern": "Knapsack DP",
  "also": [],
  "spot": "Pick the most items, each used once, when every item costs from two separate budgets."
 },
 "online-stock-span": {
  "pattern": "Monotonic stack",
  "also": [
   "Stack-based design"
  ],
  "spot": "Values arrive one by one, and each asks how far back it stays the largest."
 },
 "open-the-lock": {
  "pattern": "Shortest path BFS",
  "also": [],
  "spot": "Fewest moves to turn one state into another, where each move changes the state a little and some states are forbidden."
 },
 "pacific-atlantic-water-flow": {
  "pattern": "Grid DFS/BFS flood fill",
  "also": [
   "Multi-source BFS"
  ],
  "spot": "Asks which cells can reach two borders by flowing downhill: search backwards from each border and keep the overlap."
 },
 "palindrome-partitioning": {
  "pattern": "Backtracking with pruning",
  "also": [],
  "spot": "Asks for every way to cut a string into pieces that each pass a test."
 },
 "palindrome-permutation-ii": {
  "pattern": "Backtracking permutations",
  "also": [
   "Frequency counting"
  ],
  "spot": "Asks for every rearrangement of the letters that is a palindrome, so only one half is free to choose."
 },
 "palindromic-substrings": {
  "pattern": "Palindrome expansion",
  "also": [],
  "spot": "Count contiguous pieces that read the same both ways; each one is a mirror around a middle."
 },
 "parallel-courses": {
  "pattern": "Topological sort",
  "also": [
   "Tree BFS by level"
  ],
  "spot": "Prerequisite pairs plus 'any number at once': the fewest rounds needed is the number of layers of the ordering."
 },
 "partition-equal-subset-sum": {
  "pattern": "Knapsack DP",
  "also": [],
  "spot": "Split into two equal-sum groups, which means: can some numbers, each used once, add up to half the total?"
 },
 "partition-labels": {
  "pattern": "Farthest reach greedy",
  "also": [],
  "spot": "Cut a string into the most parts so each letter stays in one part; every letter forces its part to reach its last copy."
 },
 "partition-to-k-equal-sum-subsets": {
  "pattern": "Backtracking with pruning",
  "also": [
   "Sorting first"
  ],
  "spot": "Split at most 16 numbers into k groups that must all have the same sum."
 },
 "path-with-minimum-effort": {
  "pattern": "Dijkstra",
  "also": [
   "Binary search on the answer",
   "Union-find"
  ],
  "spot": "A route across a grid is judged by its single largest step, and you must make that worst step as small as possible."
 },
 "peak-index-in-a-mountain-array": {
  "pattern": "Binary search on a rotated or mountain array",
  "also": [],
  "spot": "Values rise to one peak and then fall, and you need the peak in O(log n)."
 },
 "perfect-squares": {
  "pattern": "Knapsack DP",
  "also": [
   "Math and number theory"
  ],
  "spot": "Fewest numbers from a fixed reusable set (the squares) that add up to exactly n."
 },
 "permutation-in-string": {
  "pattern": "Fixed-size window",
  "also": [
   "Frequency counting"
  ],
  "spot": "'Contains a rearrangement of another string': same length and same letter counts, in a contiguous stretch."
 },
 "permutation-sequence": {
  "pattern": "Math and number theory",
  "also": [
   "Backtracking permutations"
  ],
  "spot": "Asks for only the k-th ordering in sorted order, and n! is far too many to generate one by one."
 },
 "permutations": {
  "pattern": "Backtracking permutations",
  "also": [],
  "spot": "Asks for every order in which the items can be arranged."
 },
 "permutations-ii": {
  "pattern": "Backtracking permutations",
  "also": [
   "Sorting first"
  ],
  "spot": "Asks for every ordering, but the input holds equal numbers and each ordering may appear only once."
 },
 "plus-one": {
  "pattern": "Math and number theory",
  "also": [
   "Simulation"
  ],
  "spot": {
   "Java": "A number is given as a list of digits, too long for a built-in type, and must be changed by simple arithmetic.",
   "Python": "A number is given as a list of digits, one digit per cell, and must be changed by simple arithmetic."
  }
 },
 "pow-x-n": {
  "pattern": "Math and number theory",
  "also": [
   "Divide and conquer",
   "Bit tricks"
  ],
  "spot": "Raise a number to an exponent as large as two billion, so multiplying n times is too slow."
 },
 "power-of-four": {
  "pattern": "Bit tricks",
  "also": [
   "Math and number theory"
  ],
  "spot": "Asks whether a number is a power of four: exactly one 1 bit, and it sits in an even position."
 },
 "power-of-two": {
  "pattern": "Bit tricks",
  "also": [
   "Math and number theory"
  ],
  "spot": "Asks whether a number is a power of two, which in binary means exactly one 1 bit."
 },
 "product-of-array-except-self": {
  "pattern": "Prefix sums",
  "also": [],
  "spot": "Each answer combines everything except one position, and division is not allowed: left part times right part."
 },
 "queue-reconstruction-by-height": {
  "pattern": "Sorting first",
  "also": [
   "Greedy choice"
  ],
  "spot": "Each person's count only depends on taller people, so placing people tallest first never disturbs earlier placements."
 },
 "quick-sort": {
  "pattern": "In-place partitioning",
  "also": [
   "Divide and conquer"
  ],
  "spot": "Sort in place by splitting the range around one chosen value and sorting each side."
 },
 "range-module": {
  "pattern": "Segment tree",
  "also": [
   "Lazy propagation",
   "Dynamic node creation"
  ],
  "spot": "Whole ranges are switched on and off over a huge number line, and queries ask whether an entire range is covered."
 },
 "range-sum-query-2d-immutable": {
  "pattern": "Prefix sums",
  "also": [],
  "spot": "Many rectangle-sum questions on a matrix that never changes."
 },
 "range-sum-query-immutable": {
  "pattern": "Prefix sums",
  "also": [],
  "spot": "Many range-sum questions on a list that never changes."
 },
 "range-sum-query-mutable": {
  "pattern": "Segment tree",
  "also": [
   "Fenwick tree"
  ],
  "spot": "Range sum questions are mixed with single-value updates, so a prefix sum array would need rebuilding after every change."
 },
 "reconstruct-itinerary": {
  "pattern": "Eulerian path",
  "also": [
   "Graph DFS/BFS"
  ],
  "spot": "Every ticket (edge) must be used exactly once in one continuous trip from a fixed start."
 },
 "redundant-connection": {
  "pattern": "Union-find",
  "also": [
   "Cycle detection"
  ],
  "spot": "Edges are given in order and exactly one of them closes a loop: find the first edge whose ends are already joined."
 },
 "regular-expression-matching": {
  "pattern": "DP over two strings",
  "also": [],
  "spot": "Does a pattern with '.' and '*' match a whole text; compare a prefix of each."
 },
 "remove-duplicate-letters": {
  "pattern": "Monotonic stack",
  "also": [
   "Greedy choice",
   "Hash map lookup"
  ],
  "spot": "Keep one copy of each letter in the original order so the result is smallest in dictionary order."
 },
 "remove-duplicates-from-sorted-array": {
  "pattern": "Reader and writer pointers",
  "also": [],
  "spot": "Sorted array, remove repeats in place and return the new length: keepers are copied to the front."
 },
 "remove-element": {
  "pattern": "Reader and writer pointers",
  "also": [
   "In-place partitioning"
  ],
  "spot": "Remove values in place and return the new length, keeping the rest at the front."
 },
 "remove-k-digits": {
  "pattern": "Monotonic stack",
  "also": [
   "Greedy choice",
   "Monotonic stack"
  ],
  "spot": "Delete k characters, keeping the order of the rest, to make the smallest possible number."
 },
 "remove-nth-node-from-end-of-list": {
  "pattern": "Slow and fast pointers",
  "also": [
   "Linked list pointer rewiring"
  ],
  "spot": "A position is counted from the end of a list whose length you do not know."
 },
 "reorder-list": {
  "pattern": "Linked list reversal",
  "also": [
   "Slow and fast pointers"
  ],
  "spot": "The new order takes nodes from the front and the back in turn, but links only go forward."
 },
 "reorganize-string": {
  "pattern": "Heap greedy",
  "also": [
   "Frequency counting"
  ],
  "spot": "Rearrange letters so equal ones never touch; the letter with the most copies left is the hardest to place."
 },
 "repeated-dna-sequences": {
  "pattern": "Fixed-size window",
  "also": [
   "Hash set membership",
   "Bitmask as a set"
  ],
  "spot": "Asks for every substring of one fixed length (10) that appears more than once."
 },
 "replace-words": {
  "pattern": "Trie",
  "also": [],
  "spot": "Each word must be matched against a dictionary of beginnings, and the shortest one that fits wins."
 },
 "reverse-bits": {
  "pattern": "Bit tricks",
  "also": [],
  "spot": "Asks to move every bit of a 32-bit number to its mirrored position."
 },
 "reverse-integer": {
  "pattern": "Math and number theory",
  "also": [
   "Simulation"
  ],
  "spot": {
   "Java": "Reverse the decimal digits of an int and return 0 if the result does not fit in 32 bits.",
   "Python": "Reverse the decimal digits of a whole number and return 0 if the result does not fit in 32 bits."
  }
 },
 "reverse-linked-list": {
  "pattern": "Linked list reversal",
  "also": [],
  "spot": "Reverse a singly linked list in place."
 },
 "reverse-linked-list-ii": {
  "pattern": "Linked list reversal",
  "also": [
   "Linked list pointer rewiring"
  ],
  "spot": "Reverse only the nodes between two positions and keep the rest joined."
 },
 "reverse-nodes-in-k-group": {
  "pattern": "Linked list reversal",
  "also": [
   "Linked list pointer rewiring"
  ],
  "spot": "Reverse every full block of k nodes and leave a shorter last block alone."
 },
 "reverse-string": {
  "pattern": "Two pointers inward",
  "also": [],
  "spot": "Reverse in place with no second list: the first and last items trade places, then the next pair in."
 },
 "roman-to-integer": {
  "pattern": "Math and number theory",
  "also": [
   "Hash map lookup"
  ],
  "spot": "Convert a numeral written in symbols, where a smaller symbol placed before a larger one is subtracted."
 },
 "rotate-array": {
  "pattern": "Two pointers inward",
  "also": [],
  "spot": "Shift an array by k in place with O(1) extra memory: a rotation is three in-place reversals."
 },
 "rotate-image": {
  "pattern": "Matrix index manipulation",
  "also": [],
  "spot": "Turn a square grid by 90 degrees in place, with no second grid allowed."
 },
 "rotting-oranges": {
  "pattern": "Multi-source BFS",
  "also": [],
  "spot": "Something spreads from many cells at the same time, one step per minute, and the total time is asked."
 },
 "running-sum-of-1d-array": {
  "pattern": "Prefix sums",
  "also": [],
  "spot": "Each answer is the total of everything up to that position, so it extends the answer just before it."
 },
 "same-tree": {
  "pattern": "Tree DFS (top-down)",
  "also": [],
  "spot": "Two trees must match in shape and values, so you compare them position by position at the same time."
 },
 "search-a-2d-matrix": {
  "pattern": "Binary search on a sorted array",
  "also": [
   "Matrix index manipulation"
  ],
  "spot": "Rows are sorted and each row starts above the end of the previous one, so the grid reads as one sorted list."
 },
 "search-a-2d-matrix-ii": {
  "pattern": "Sorted matrix staircase",
  "also": [],
  "spot": "Rows and columns are each sorted, but the rows do not join into one sorted list."
 },
 "search-in-rotated-sorted-array": {
  "pattern": "Binary search on a rotated or mountain array",
  "also": [],
  "spot": "Find a target in a sorted array that was rotated, in O(log n)."
 },
 "search-in-rotated-sorted-array-ii": {
  "pattern": "Binary search on a rotated or mountain array",
  "also": [],
  "spot": "Rotated sorted array that may contain repeated values: is the target in it?"
 },
 "search-insert-position": {
  "pattern": "Binary search on a sorted array",
  "also": [],
  "spot": "Sorted array: return the target's index, or the index where it would be inserted."
 },
 "sequence-reconstruction": {
  "pattern": "Topological sort",
  "also": [],
  "spot": {
   "Java": "Asks whether before-and-after clues allow exactly one ordering: true only if one item is free at every step.",
   "Python": "Asks whether before-and-after clues allow exactly one ordering: True only if one item is free at every step."
  }
 },
 "serialize-and-deserialize-binary-tree": {
  "pattern": "Tree construction",
  "also": [
   "Tree DFS (top-down)",
   "Design / data structure"
  ],
  "spot": "A tree must be written as text and rebuilt exactly, so the shape has to be saved along with the values."
 },
 "set-matrix-zeroes": {
  "pattern": "Matrix index manipulation",
  "also": [],
  "spot": "A zero must wipe its whole row and column, in the same grid and with constant extra memory."
 },
 "shortest-path-in-binary-matrix": {
  "pattern": "Shortest path BFS",
  "also": [],
  "spot": "Fewest moves from one corner of a grid to another when every move costs the same."
 },
 "shortest-subarray-with-sum-at-least-k": {
  "pattern": "Monotonic deque",
  "also": [
   "Prefix sums"
  ],
  "spot": "Shortest subarray with sum at least k when numbers may be negative, so a plain window does not work."
 },
 "simplify-path": {
  "pattern": "Stack matching",
  "also": [],
  "spot": "A '..' part cancels the nearest folder still standing before it."
 },
 "single-number": {
  "pattern": "XOR cancelling",
  "also": [
   "Hash set membership"
  ],
  "spot": "Every value appears twice except one, and no extra memory is allowed."
 },
 "single-number-ii": {
  "pattern": "Bit by bit counting",
  "also": [],
  "spot": "Every value appears three times except one, so pairs no longer cancel; count the 1s in each bit position instead."
 },
 "single-number-iii": {
  "pattern": "XOR cancelling",
  "also": [
   "Bit tricks"
  ],
  "spot": "Every value appears twice except two, and constant extra memory is asked."
 },
 "single-threaded-cpu": {
  "pattern": "Heap greedy",
  "also": [
   "Sorting first",
   "Simulation"
  ],
  "spot": "Tasks arrive over time and the machine always picks the shortest task that is waiting."
 },
 "sliding-window-maximum": {
  "pattern": "Monotonic deque",
  "also": [
   "Fixed-size window"
  ],
  "spot": "The largest value of every window of size k is asked, and rescanning each window is too slow."
 },
 "smallest-string-with-swaps": {
  "pattern": "Union-find",
  "also": [
   "Sorting first"
  ],
  "spot": "Pairs of positions may be swapped any number of times, so positions linked by chains of pairs can be freely rearranged."
 },
 "sort-colors": {
  "pattern": "In-place partitioning",
  "also": [],
  "spot": "Only three distinct values to sort, in place and in one pass."
 },
 "spiral-matrix": {
  "pattern": "Matrix index manipulation",
  "also": [
   "Simulation"
  ],
  "spot": "Read the cells of a grid in a fixed spiral order, ring by ring."
 },
 "split-array-largest-sum": {
  "pattern": "Binary search on the answer",
  "also": [
   "Greedy choice"
  ],
  "spot": "Cut an array into k runs so the largest run sum is as small as possible."
 },
 "sqrt-x": {
  "pattern": "Binary search on the answer",
  "also": [],
  "spot": "Largest whole number k with k × k at most x: a yes/no test that flips once over 0..x."
 },
 "stock-cooldown": {
  "pattern": "DP with extra state",
  "also": [],
  "spot": "Many trades allowed, but a rule ties today to yesterday (a rest day after selling), so the day alone is not enough."
 },
 "stone-game": {
  "pattern": "Game DP",
  "also": [
   "Interval DP"
  ],
  "spot": "Two players play their best taking from either end of a row, so what is left is always one stretch."
 },
 "stone-game-ii": {
  "pattern": "Game DP",
  "also": [
   "DP with extra state",
   "Prefix sums"
  ],
  "spot": "Two players play their best, and the allowed move size depends on a value M that grows during the game."
 },
 "stone-game-iii": {
  "pattern": "Game DP",
  "also": [
   "1-D DP on a line"
  ],
  "spot": "Two players play their best in turns, each taking 1 to 3 items from the front of a row."
 },
 "subarray-sum-equals-k": {
  "pattern": "Prefix sums + hash map",
  "also": [],
  "spot": "Count subarrays with sum exactly k when the numbers may be negative, so a window cannot be used."
 },
 "subarray-sums-divisible-by-k": {
  "pattern": "Prefix sums + hash map",
  "also": [],
  "spot": "Count subarrays whose sum is divisible by k: only remainders matter."
 },
 "subsets": {
  "pattern": "Backtracking subsets",
  "also": [],
  "spot": "Asks for every possible selection of the items, and the list is small enough that 2^n answers are fine."
 },
 "subsets-ii": {
  "pattern": "Backtracking subsets",
  "also": [
   "Sorting first"
  ],
  "spot": "Asks for all subsets but the input may hold equal numbers and the answer must not repeat a subset."
 },
 "substring-with-concatenation-of-all-words": {
  "pattern": "Growing and shrinking window",
  "also": [
   "Frequency counting",
   "Fixed-size window"
  ],
  "spot": "All words have the same length, so a match is a row of whole blocks whose word counts equal the needed counts."
 },
 "subtree-of-another-tree": {
  "pattern": "Tree DFS (top-down)",
  "also": [],
  "spot": "A small tree must appear whole inside a big one, so every node of the big tree is a possible starting point."
 },
 "sudoku-solver": {
  "pattern": "Backtracking on a board",
  "also": [],
  "spot": "Fill the empty cells of a grid so that row, column and box rules all hold at once."
 },
 "sum-of-all-subsets-xor-total": {
  "pattern": "Backtracking subsets",
  "also": [
   "Bit tricks"
  ],
  "spot": "A value must be computed for every subset and added up, with a tiny input (about 12 numbers)."
 },
 "sum-of-subarray-minimums": {
  "pattern": "Monotonic stack",
  "also": [],
  "spot": "A total over all subarrays of each one's minimum: count how many subarrays each element is the minimum of."
 },
 "sum-of-two-integers": {
  "pattern": "Bit tricks",
  "also": [],
  "spot": "Add two integers without using + or -."
 },
 "surrounded-regions": {
  "pattern": "Grid DFS/BFS flood fill",
  "also": [],
  "spot": "Regions are 'captured' unless they touch the border, so start the fill from the border cells instead of from the inside."
 },
 "swim-in-rising-water": {
  "pattern": "Dijkstra",
  "also": [
   "Binary search on the answer",
   "Union-find"
  ],
  "spot": "A route across a grid opens at the time of its highest square, and the earliest possible arrival is asked."
 },
 "target-sum": {
  "pattern": "Knapsack DP",
  "also": [],
  "spot": "Give each number a plus or minus and count the choices that reach a target sum."
 },
 "task-scheduler": {
  "pattern": "Heap greedy",
  "also": [
   "Queue simulation"
  ],
  "spot": "Repeated tasks need a gap between equal ones, and you want the shortest total time."
 },
 "time-based-key-value-store": {
  "pattern": "Binary search on a sorted array",
  "also": [
   "Hash map lookup",
   "Design / data structure"
  ],
  "spot": "Timestamps per key only go up, and a get wants the latest entry at or before a given time."
 },
 "top-k-frequent-elements": {
  "pattern": "Frequency counting",
  "also": [
   "Heap top-k"
  ],
  "spot": "'k most frequent' means count every value first, then pick the largest counts without a full sort."
 },
 "transpose-matrix": {
  "pattern": "Matrix index manipulation",
  "also": [],
  "spot": "Rows must become columns: every cell moves to a new place given by a simple index rule."
 },
 "trapping-rain-water": {
  "pattern": "Two pointers inward",
  "also": [],
  "spot": "Water above each bar depends on the tallest bar on its left and on its right; the lower of the two sets the level."
 },
 "triangle": {
  "pattern": "Grid DP",
  "also": [],
  "spot": "Cheapest top-to-bottom path where each step goes to one of the two cells below."
 },
 "tribonacci": {
  "pattern": "1-D DP on a line",
  "also": [],
  "spot": "Each value is defined as the sum of a fixed few values just before it."
 },
 "trie": {
  "pattern": "Trie",
  "also": [
   "Design / data structure"
  ],
  "spot": "Store words, then answer both 'is this word present' and 'does any word start with these letters'."
 },
 "two-sum": {
  "pattern": "Hash map lookup",
  "also": [],
  "spot": "Unsorted list and you need the indexes of a pair with a target sum: each number's partner is one exact value."
 },
 "two-sum-sorted": {
  "pattern": "Two pointers inward",
  "also": [],
  "spot": "The array is already sorted and you need a pair with a target sum using O(1) extra memory."
 },
 "unique-paths": {
  "pattern": "Grid DP",
  "also": [
   "Math and number theory"
  ],
  "spot": "Count routes across a grid when you may only step right or down."
 },
 "unique-paths-ii": {
  "pattern": "Grid DP",
  "also": [],
  "spot": "Count right-or-down routes across a grid where some cells are blocked."
 },
 "valid-anagram": {
  "pattern": "Frequency counting",
  "also": [],
  "spot": "Same letters used the same number of times with order ignored: compare letter counts."
 },
 "valid-palindrome": {
  "pattern": "Two pointers inward",
  "also": [],
  "spot": "'Reads the same forwards and backwards' means each character must match its mirror from the other end."
 },
 "valid-palindrome-ii": {
  "pattern": "Two pointers inward",
  "also": [],
  "spot": "Palindrome check with one deletion allowed: only the first mismatching pair can use the deletion."
 },
 "valid-parentheses": {
  "pattern": "Stack matching",
  "also": [],
  "spot": "Brackets of several kinds must close in the reverse order they opened, so each closer pairs with the most recent open one."
 },
 "valid-parenthesis-string": {
  "pattern": "Greedy choice",
  "also": [
   "Stack matching"
  ],
  "spot": "A bracket string with wildcard stars that can each be an opening bracket, a closing bracket or nothing."
 },
 "valid-sudoku": {
  "pattern": "Hash set membership",
  "also": [
   "Matrix index manipulation"
  ],
  "spot": "'No repeat in any row, column or box' is a seen-before check done in three groups at once."
 },
 "validate-bst": {
  "pattern": "Binary search tree property",
  "also": [
   "Tree DFS (top-down)"
  ],
  "spot": "Asks whether every node respects the smaller left, larger right rule against all nodes above it."
 },
 "verifying-an-alien-dictionary": {
  "pattern": "Hash map lookup",
  "also": [],
  "spot": "A custom letter order is given and you only check a list against it: turn each letter into its rank and compare neighbours."
 },
 "walls-and-gates": {
  "pattern": "Multi-source BFS",
  "also": [],
  "spot": "Every empty cell needs the distance to its nearest gate, and there are many gates: let all gates search at once."
 },
 "wiggle-subsequence": {
  "pattern": "Greedy choice",
  "also": [],
  "spot": "Asks for the longest subsequence (numbers may be skipped) that alternates up and down, so only turning points count."
 },
 "word-break": {
  "pattern": "1-D DP on a line",
  "also": [
   "Trie"
  ],
  "spot": "Yes or no: can a string be cut into dictionary words, so each prefix is either splittable or not."
 },
 "word-break-ii": {
  "pattern": "Backtracking with pruning",
  "also": [
   "Hash set membership"
  ],
  "spot": "Asks to list every way to split a string into dictionary words, not just whether one exists."
 },
 "word-ladder": {
  "pattern": "Shortest path BFS",
  "also": [],
  "spot": "Shortest chain from one word to another, changing one letter per step: words are nodes, one-letter changes are edges."
 },
 "word-search": {
  "pattern": "Backtracking on a board",
  "also": [
   "Grid DFS/BFS flood fill"
  ],
  "spot": "Trace a word through touching cells of a grid, and a cell may not be used twice on one path."
 },
 "word-search-ii": {
  "pattern": "Trie",
  "also": [
   "Backtracking on a board"
  ],
  "spot": "Many words must be found as paths on one letter grid, and the words share beginnings."
 },
 "xor-queries-of-a-subarray": {
  "pattern": "Prefix sums",
  "also": [
   "XOR cancelling"
  ],
  "spot": "Many questions ask for the XOR of a range of the same unchanging array."
 }
};
