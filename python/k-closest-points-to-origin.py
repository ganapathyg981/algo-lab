import heapq


def k_closest(points: list[list[int]], k: int) -> list[list[int]]:  #@1
    # max-heap by dist²: farthest kept point on top.
    # heapq is a min-heap, so each entry is (-dist, point)
    heap = []  #@3,4
    for p in points:  #@5
        heapq.heappush(heap, (-dist(p), p))  #@6
        if len(heap) > k:  #@7
            heapq.heappop(heap)  # drop farthest  #@7
    return [p for _, p in heap]  #@9


def dist(p: list[int]) -> int:  #@11
    return p[0] * p[0] + p[1] * p[1]  #@11

# ---- tests (not shown in the app) ----
def _pairs(flat):
    return [[flat[i], flat[i + 1]] for i in range(0, len(flat), 2)]


def _same(got, want):
    return sorted(map(tuple, got)) == sorted(want)


assert _same(k_closest(_pairs([3, 3, 4, -1, -2, 4, 1, 1, 0, -2, -3, 0]), 3),
             [(1, 1), (0, -2), (-3, 0)])
assert _same(k_closest(_pairs([1, 3, -2, 2]), 1), [(-2, 2)])
# three points tie at dist 5, so which two are kept depends on heap internals
_got = k_closest(_pairs([1, 2, 2, 1, -1, -2, 3, 0]), 2)
assert len(_got) == 2 and all(dist(p) == 5 for p in _got)
assert _same(k_closest(_pairs([2, 2, -1, 0, 0, 3]), 3), [(-1, 0), (2, 2), (0, 3)])
assert k_closest([[0, 0]], 1) == [[0, 0]]

import random

random.seed(16)
for _ in range(300):
    pts = [[random.randint(-6, 6), random.randint(-6, 6)] for _ in range(random.randint(1, 9))]
    kk = random.randint(1, len(pts))
    got = k_closest(pts, kk)
    assert len(got) == kk
    assert sorted(dist(p) for p in got) == sorted(dist(p) for p in pts)[:kk]
