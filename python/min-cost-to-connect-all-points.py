import heapq


def min_cost_connect_points(points: list[list[int]]) -> int:  #@1
    n, total, used = len(points), 0, 0  #@2
    in_tree = [False] * n  #@3
    heap = []  # (cost, point)  #@4,5
    heapq.heappush(heap, (0, 0))  #@6
    while used < n:  #@7
        cost, i = heapq.heappop(heap)  #@8,9
        if in_tree[i]:  # would close a loop  #@10
            continue  #@10
        in_tree[i] = True  #@11
        total += cost  #@12
        used += 1  #@13
        for j in range(n):  #@14
            if in_tree[j]:  #@15
                continue  #@15
            d = (abs(points[i][0] - points[j][0])  #@16
                 + abs(points[i][1] - points[j][1]))  #@17
            heapq.heappush(heap, (d, j))  #@18
    return total  #@21

# ---- tests (not shown in the app) ----
assert min_cost_connect_points([[0, 0], [2, 2], [3, 10], [5, 2], [7, 0]]) == 20
assert min_cost_connect_points([[3, 12], [-2, 5], [-4, 1]]) == 18
assert min_cost_connect_points([[0, 0], [1, 1], [1, 0], [-1, 1]]) == 4
assert min_cost_connect_points([[0, 0]]) == 0
assert min_cost_connect_points([[0, 0], [3, 4]]) == 7

import random


def _kruskal(points):
    n = len(points)
    es = sorted((abs(points[a][0] - points[b][0]) + abs(points[a][1] - points[b][1]), a, b)
                for a in range(n) for b in range(a + 1, n))
    p = list(range(n))

    def root(x):
        while p[x] != x:
            x = p[x]
        return x

    total = 0
    for w, a, b in es:
        ra, rb = root(a), root(b)
        if ra != rb:
            p[ra] = rb
            total += w
    return total


random.seed(17)
for _ in range(200):
    pts = [[random.randint(-9, 9), random.randint(-9, 9)] for _ in range(random.randint(1, 8))]
    assert min_cost_connect_points(pts) == _kruskal(pts), pts
