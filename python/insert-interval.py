def insert(intervals: list[list[int]], new_interval: list[int]) -> list[list[int]]:  #@1,2
    s, e = new_interval[0], new_interval[1]  #@3
    res = []  #@4
    i, n = 0, len(intervals)  #@5
    while i < n and intervals[i][1] < s:  #@6
        res.append(intervals[i])  # ends before s  #@7
        i += 1  #@8
    while i < n and intervals[i][0] <= e:  #@10
        s = min(s, intervals[i][0])  #@11
        e = max(e, intervals[i][1])  #@12
        i += 1  #@13
    res.append([s, e])  #@15
    while i < n:  #@16
        res.append(intervals[i])  # starts after e  #@17
        i += 1  #@18
    return res  #@20

# ---- tests (not shown in the app) ----
import random

assert insert([[1, 2], [3, 5], [6, 7], [8, 9], [11, 11]], [4, 8]) == [[1, 2], [3, 9], [11, 11]]
assert insert([[1, 3], [6, 9]], [2, 6]) == [[1, 9]]
assert insert([[0, 1], [3, 4], [9, 10]], [6, 7]) == [[0, 1], [3, 4], [6, 7], [9, 10]]
assert insert([], [5, 7]) == [[5, 7]]
assert insert([[3, 4]], [0, 1]) == [[0, 1], [3, 4]]
assert insert([[3, 4]], [6, 8]) == [[3, 4], [6, 8]]


def brute(intervals, new_interval):
    items = sorted(intervals + [new_interval])
    out = [list(items[0])]
    for a, b in items[1:]:
        if a <= out[-1][1]:
            out[-1][1] = max(out[-1][1], b)
        else:
            out.append([a, b])
    return out


random.seed(3)
for _ in range(300):
    intervals = []
    t = 0
    for _ in range(random.randint(0, 5)):
        a = t + random.randint(1, 4)
        b = a + random.randint(0, 3)
        intervals.append([a, b])
        t = b
    a = random.randint(0, 25)
    new = [a, a + random.randint(0, 8)]
    assert insert([x[:] for x in intervals], new[:]) == brute(intervals, new)
