import heapq


def longest_diverse_string(a: int, b: int, c: int) -> str:  #@1
    # max-heap by count left. heapq is a min-heap, so each entry is
    # (-count, letter): the letter with the most copies left is on top
    heap = []  #@2,3
    if a > 0:  #@4
        heapq.heappush(heap, (-a, "a"))  #@4
    if b > 0:  #@5
        heapq.heappush(heap, (-b, "b"))  #@5
    if c > 0:  #@6
        heapq.heappush(heap, (-c, "c"))  #@6
    res = []  #@7
    while heap:  #@8
        top = heapq.heappop(heap)  #@9
        n = len(res)  #@10
        if n >= 2 and res[n - 1] == top[1] and res[n - 2] == top[1]:  #@11,12
            if not heap:  #@13
                break  #@13
            second = heapq.heappop(heap)  #@14
            res.append(second[1])  #@15
            second = (second[0] + 1, second[1])  # one copy used  #@16
            if second[0] < 0:  # copies still left  #@17
                heapq.heappush(heap, second)  #@17
            heapq.heappush(heap, top)  #@18
        else:  #@19
            res.append(top[1])  #@20
            top = (top[0] + 1, top[1])  # one copy used  #@21
            if top[0] < 0:  # copies still left  #@22
                heapq.heappush(heap, top)  #@22
    return "".join(res)  #@25

# ---- tests (not shown in the app) ----
assert longest_diverse_string(1, 1, 7) == "ccaccbcc"
assert longest_diverse_string(2, 2, 1) == "ababc"
assert longest_diverse_string(7, 1, 0) == "aabaa"
assert longest_diverse_string(0, 0, 3) == "cc"
assert longest_diverse_string(0, 0, 0) == ""

import random
from functools import lru_cache


@lru_cache(maxsize=None)
def _best(a, b, c, last, run):
    best = 0
    for idx, ch in enumerate("abc"):
        left = (a, b, c)[idx]
        if left == 0 or (ch == last and run == 2):
            continue
        nxt = [a, b, c]
        nxt[idx] -= 1
        best = max(best, 1 + _best(nxt[0], nxt[1], nxt[2], ch, run + 1 if ch == last else 1))
    return best


random.seed(20)
for _ in range(200):
    x, y, z = (random.randint(0, 7) for _ in range(3))
    got = longest_diverse_string(x, y, z)
    assert "aaa" not in got and "bbb" not in got and "ccc" not in got
    assert got.count("a") <= x and got.count("b") <= y and got.count("c") <= z
    assert len(got) == _best(x, y, z, "", 0)
