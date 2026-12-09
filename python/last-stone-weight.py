import heapq


def last_stone_weight(stones: list[int]) -> int:  #@1
    # max-heap: the heaviest stone sits at the root.
    # heapq is a min-heap, so every weight is stored negated
    heap = []  #@3,4
    for s in stones:  #@5
        heapq.heappush(heap, -s)  #@5
    while len(heap) > 1:  #@6
        y = -heapq.heappop(heap)  # heaviest  #@7
        x = -heapq.heappop(heap)  # second heaviest  #@8
        if y > x:  #@9
            heapq.heappush(heap, -(y - x))  #@9
    return 0 if not heap else -heap[0]  #@11

# ---- tests (not shown in the app) ----
assert last_stone_weight([2, 7, 4, 1, 8, 1]) == 1
assert last_stone_weight([10, 4, 2, 10]) == 2
assert last_stone_weight([3, 3]) == 0
assert last_stone_weight([5]) == 5
assert last_stone_weight([]) == 0

import random


def _brute(stones):
    a = sorted(stones)
    while len(a) > 1:
        y = a.pop()
        x = a.pop()
        if y > x:
            a.append(y - x)
            a.sort()
    return a[0] if a else 0


random.seed(19)
for _ in range(300):
    a = [random.randint(1, 12) for _ in range(random.randint(1, 8))]
    assert last_stone_weight(a) == _brute(a)
