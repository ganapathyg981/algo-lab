import heapq
from collections import deque


def least_interval(tasks: list[str], n: int) -> int:  #@1
    count = [0] * 26  #@2
    for t in tasks:  #@3
        count[ord(t) - ord("A")] += 1  #@3
    # max-heap of counts left (heapq is a min-heap, so counts are negated)
    heap = []  #@4,5
    for c in count:  #@6
        if c > 0:  #@6
            heapq.heappush(heap, -c)  #@6
    wait = deque()  # (left, free)  #@7
    time = 0  #@8
    while heap or wait:  #@9
        time += 1  #@10
        if heap:  #@11
            left = -heapq.heappop(heap) - 1  # run it once  #@12
            if left > 0:  #@13
                wait.append((left, time + n))  #@14
        if wait and wait[0][1] == time:  #@16
            heapq.heappush(heap, -wait.popleft()[0])  # cooldown over  #@17
    return time  #@19

# ---- tests (not shown in the app) ----
assert least_interval(list("AAABBB"), 2) == 8
assert least_interval(list("AAAB"), 3) == 9
assert least_interval(list("ACADBB"), 1) == 6
assert least_interval(list("A"), 2) == 1
assert least_interval("AAABBB", 0) == 6
assert least_interval([], 3) == 0

import random
from collections import Counter

random.seed(23)
for _ in range(300):
    ts = [random.choice("ABCD") for _ in range(random.randint(1, 10))]
    gap = random.randint(0, 4)
    cnt = Counter(ts)
    top = max(cnt.values())
    formula = max(len(ts), (top - 1) * (gap + 1) + sum(1 for v in cnt.values() if v == top))
    assert least_interval(ts, gap) == formula
