class Node:  #@3
    def __init__(self):  #@3
        self.left = None  # made only when needed  #@4
        self.right = None  #@4
        self.all = False  # is my whole span tracked?  #@5
        self.lazy = 0  # note for my children: 1 track all, -1 untrack all, 0 none  #@6


class RangeModule:  #@1
    MAX = 1_000_000_000  #@2

    def __init__(self):
        self.root = Node()  #@8

    def add_range(self, left: int, right: int) -> None:  #@9
        self.update(self.root, 0, self.MAX, left, right, True)  #@10

    def remove_range(self, left: int, right: int) -> None:  #@12
        self.update(self.root, 0, self.MAX, left, right, False)  #@13

    def query_range(self, left: int, right: int) -> bool:  #@15
        return self.query(self.root, 0, self.MAX, left, right)  #@16

    # node covers [lo, hi); the request is [l, r)
    def update(self, node: Node, lo: int, hi: int, l: int, r: int, val: bool) -> None:  #@19,20
        if r <= lo or hi <= l:  # outside  #@21
            return  #@21
        if l <= lo and hi <= r:  # fully inside  #@22
            node.all = val  #@23
            node.lazy = 1 if val else -1  #@24
            return  #@25
        self.push_down(node)  #@27
        mid = (lo + hi) // 2  #@28
        self.update(node.left, lo, mid, l, r, val)  #@29
        self.update(node.right, mid, hi, l, r, val)  #@30
        node.all = node.left.all and node.right.all  #@31

    def query(self, node: Node, lo: int, hi: int, l: int, r: int) -> bool:  #@33
        if r <= lo or hi <= l:  # outside  #@34
            return True  #@34
        if l <= lo and hi <= r:  # fully inside  #@35
            return node.all  #@35
        self.push_down(node)  #@36
        mid = (lo + hi) // 2  #@37
        return (self.query(node.left, lo, mid, l, r)  #@38
                and self.query(node.right, mid, hi, l, r))  #@39

    def push_down(self, node: Node) -> None:  #@41
        if node.left is None:  #@42
            node.left = Node()  #@42
        if node.right is None:  #@43
            node.right = Node()  #@43
        if node.lazy == 0:  #@44
            return  #@44
        node.left.all = node.right.all = node.lazy == 1  #@45
        node.left.lazy = node.right.lazy = node.lazy  #@46
        node.lazy = 0  #@47

# ---- tests (not shown in the app) ----
import random


def _run(ops):
    rm = RangeModule()
    out = []
    for kind, left, right in ops:
        if kind == "add":
            rm.add_range(left, right)
        elif kind == "remove":
            rm.remove_range(left, right)
        else:
            out.append(rm.query_range(left, right))
    return out


assert _run([["add", 2, 7], ["remove", 4, 5], ["query", 2, 4], ["query", 3, 5],
             ["query", 5, 6]]) == [True, False, True]
assert _run([["add", 1, 3], ["add", 3, 6], ["query", 2, 5], ["query", 5, 7]]) == [True, False]
assert _run([["add", 0, 8], ["remove", 2, 6], ["add", 3, 4], ["query", 3, 4],
             ["query", 2, 4]]) == [True, False]
assert _run([["query", 3, 5], ["remove", 1, 4], ["add", 3, 5], ["query", 3, 5]]) == [False, True]
assert _run([["add", 1, 999_999_999], ["query", 1, 999_999_999], ["query", 0, 2]]) == [True, False]

random.seed(8)
for _ in range(60):
    rm, tracked = RangeModule(), set()
    for _ in range(25):
        left = random.randint(0, 28)
        right = random.randint(left + 1, 30)
        kind = random.choice(["add", "remove", "query"])
        if kind == "add":
            rm.add_range(left, right)
            tracked.update(range(left, right))
        elif kind == "remove":
            rm.remove_range(left, right)
            tracked.difference_update(range(left, right))
        else:
            assert rm.query_range(left, right) == all(x in tracked for x in range(left, right))
