from collections import deque


def can_reach(s: str, min_jump: int, max_jump: int) -> bool:  #@1
    n = len(s)  #@2
    farthest = 0  #@2
    queue = deque()  #@3
    queue.append(0)  #@4
    while queue:  #@5
        i = queue.popleft()  #@6
        start = max(i + min_jump, farthest + 1)  #@7
        end = min(i + max_jump, n - 1)  #@8
        for j in range(start, end + 1):  #@9
            if s[j] == "0":  #@10
                if j == n - 1:  #@11
                    return True  #@11
                queue.append(j)  #@12
        farthest = i + max_jump  #@15
    return False  #@17

# ---- tests (not shown in the app) ----
assert can_reach("011010", 2, 3) is True
assert can_reach("01101110", 2, 3) is False
assert can_reach("00000000", 2, 4) is True
assert can_reach("0101", 1, 2) is False
assert can_reach("00", 1, 1) is True

import random


def _brute(s, lo, hi):
    n = len(s)
    ok = [False] * n
    ok[0] = True
    for i in range(n):
        if ok[i]:
            for j in range(i + lo, min(n - 1, i + hi) + 1):
                if s[j] == "0":
                    ok[j] = True
    return ok[-1]


random.seed(4)
for _ in range(800):
    m = random.randint(2, 10)
    t = "0" + "".join(random.choice("001") for _ in range(m - 1))
    lo = random.randint(1, 3)
    hi = random.randint(lo, 4)
    assert can_reach(t, lo, hi) == _brute(t, lo, hi)
