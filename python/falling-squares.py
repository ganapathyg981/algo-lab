class Solution:  #@1
    def __init__(self):
        self.max = []  # tallest height in the node's slots  #@2
        self.lazy = []  # note: "all my slots are this height"  #@3

    def falling_squares(self, positions: list[list[int]]) -> list[int]:  #@5
        edges = set()  #@6
        for p in positions:  #@7
            edges.add(p[0])  # left edge  #@8
            edges.add(p[0] + p[1])  # right edge  #@9
        index = {}  #@11
        for x in sorted(edges):  #@12
            index[x] = len(index)  #@12
        m = len(index) - 1  # number of slots  #@13
        self.max = [0] * (4 * m)  #@14
        self.lazy = [0] * (4 * m)  # 0 = no note  #@15
        res = []  #@16
        tallest = 0  #@17
        for p in positions:  #@18
            l = index[p[0]]  # first slot  #@19
            r = index[p[0] + p[1]] - 1  # last slot  #@20
            base = self.query(1, 0, m - 1, l, r)  #@21
            top = base + p[1]  #@22
            self.assign(1, 0, m - 1, l, r, top)  #@23
            tallest = max(tallest, top)  #@24
            res.append(tallest)  #@25
        return res  #@27

    def push_down(self, node: int) -> None:  #@30
        if self.lazy[node] == 0:  #@31
            return  #@31
        for c in (2 * node, 2 * node + 1):  #@32
            self.max[c] = self.lazy[node]  #@33
            self.lazy[c] = self.lazy[node]  #@34
        self.lazy[node] = 0  #@36

    def query(self, node: int, lo: int, hi: int, l: int, r: int) -> int:  #@39
        if r < lo or hi < l:  #@40
            return 0  #@40
        if l <= lo and hi <= r:  #@41
            return self.max[node]  #@41
        self.push_down(node)  #@42
        mid = (lo + hi) // 2  #@43
        return max(self.query(2 * node, lo, mid, l, r),  #@44
                   self.query(2 * node + 1, mid + 1, hi, l, r))  #@45

    def assign(self, node: int, lo: int, hi: int, l: int, r: int, h: int) -> None:  #@48
        if r < lo or hi < l:  #@49
            return  #@49
        if l <= lo and hi <= r:  #@50
            self.max[node] = h  #@51
            self.lazy[node] = h  # leave a note, stop here  #@52
            return  #@53
        self.push_down(node)  #@55
        mid = (lo + hi) // 2  #@56
        self.assign(2 * node, lo, mid, l, r, h)  #@57
        self.assign(2 * node + 1, mid + 1, hi, l, r, h)  #@58
        self.max[node] = max(self.max[2 * node], self.max[2 * node + 1])  #@59

# ---- tests (not shown in the app) ----
import random


def _run(lefts, sides):
    return Solution().falling_squares([[a, b] for a, b in zip(lefts, sides)])


assert _run([1, 2, 6], [2, 3, 1]) == [2, 5, 5]
assert _run([100, 200], [100, 100]) == [100, 100]
assert _run([2, 1, 3, 6], [3, 2, 4, 1]) == [3, 5, 7, 8]
assert _run([1, 5, 2, 0], [2, 2, 4, 1]) == [2, 2, 6, 6]
assert _run([1], [1]) == [1]


def _brute(lefts, sides):
    heights = [0] * 60
    out, tallest = [], 0
    for a, b in zip(lefts, sides):
        top = max(heights[a:a + b]) + b
        for x in range(a, a + b):
            heights[x] = top
        tallest = max(tallest, top)
        out.append(tallest)
    return out


random.seed(7)
for _ in range(300):
    k = random.randint(1, 10)
    lefts = [random.randint(0, 30) for _ in range(k)]
    sides = [random.randint(1, 12) for _ in range(k)]
    assert _run(lefts, sides) == _brute(lefts, sides)
