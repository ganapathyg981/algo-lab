res = []  #@1


def generate_parenthesis(n: int) -> list[str]:  #@3
    global res
    res = []  # start fresh on every call
    backtrack(n, 0, 0, [])  #@4
    return res  #@5


def backtrack(n: int, open: int, close: int, sb: list[str]) -> None:  #@8
    if len(sb) == 2 * n:  #@9
        res.append("".join(sb))  #@10
        return  #@11
    if open < n:  #@13
        sb.append("(")  #@14
        backtrack(n, open + 1, close, sb)  #@15
        sb.pop()  #@16
    if close < open:  #@18
        sb.append(")")  #@19
        backtrack(n, open, close + 1, sb)  #@20
        sb.pop()  #@21

# ---- tests (not shown in the app) ----
assert generate_parenthesis(3) == ["((()))", "(()())", "(())()", "()(())", "()()()"]
assert generate_parenthesis(2) == ["(())", "()()"]
assert generate_parenthesis(1) == ["()"]
assert generate_parenthesis(0) == [""]

import itertools


def _balanced(s):
    depth = 0
    for ch in s:
        depth += 1 if ch == "(" else -1
        if depth < 0:
            return False
    return depth == 0


for size in range(1, 6):
    want = ["".join(p) for p in itertools.product("()", repeat=2 * size) if _balanced(p)]
    assert generate_parenthesis(size) == want
