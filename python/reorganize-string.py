import heapq


def reorganize_string(s: str) -> str:  #@1
    count = [0] * 26  #@2
    for c in s:  #@3
        count[ord(c) - ord("a")] += 1  #@3
    # max-heap by count left. heapq is a min-heap, so each entry is
    # (-count, letter index)
    heap = []  #@4,5
    for i in range(26):  #@6
        if count[i] > 0:  #@7
            heapq.heappush(heap, (-count[i], i))  #@8
    res = []  #@9
    prev = None  # the letter just used: it sits out one turn  #@10
    while heap or prev is not None:  #@11
        if not heap:  #@12
            return ""  #@12
        top = heapq.heappop(heap)  #@13
        res.append(chr(ord("a") + top[1]))  #@14
        top = (top[0] + 1, top[1])  # one copy used  #@15
        if prev is not None:  #@16
            heapq.heappush(heap, prev)  #@16
        prev = top if top[0] < 0 else None  #@17
    return "".join(res)  #@19

# ---- tests (not shown in the app) ----
assert reorganize_string("aaabbc") == "ababac"
assert reorganize_string("aab") == "aba"
assert reorganize_string("aaab") == ""
assert reorganize_string("z") == "z"
assert reorganize_string("") == ""

import random

random.seed(21)
for _ in range(400):
    t = "".join(random.choice("abc") for _ in range(random.randint(1, 9)))
    got = reorganize_string(t)
    possible = max(t.count(ch) for ch in "abc") <= (len(t) + 1) // 2
    if possible:
        assert sorted(got) == sorted(t)
        assert all(got[i] != got[i + 1] for i in range(len(got) - 1))
    else:
        assert got == ""
