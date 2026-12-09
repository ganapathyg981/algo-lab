def merge(intervals: list[list[int]]) -> list[list[int]]:  #@1
    intervals.sort(key=lambda a: a[0])  #@2
    res = []  #@3
    res.append(intervals[0])  #@4
    for i in range(1, len(intervals)):  #@5
        last = res[-1]  #@6
        cur = intervals[i]  #@7
        if cur[0] <= last[1]:  #@8
            last[1] = max(last[1], cur[1])  #@9
        else:  #@10
            res.append(cur)  # gap: new block  #@11
    return res  #@14

# ---- tests (not shown in the app) ----
import random

assert merge([[0, 2], [1, 5], [7, 8], [10, 11]]) == [[0, 5], [7, 8], [10, 11]]
assert merge([[7, 9], [1, 8], [3, 5], [10, 11]]) == [[1, 9], [10, 11]]
assert merge([[1, 4], [4, 5]]) == [[1, 5]]
assert merge([[0, 1], [3, 4], [6, 7]]) == [[0, 1], [3, 4], [6, 7]]
assert merge([[5, 5]]) == [[5, 5]]


def brute(intervals):
    # work on half-steps so touching intervals join and point intervals count
    covered = [False] * 80
    for a, b in intervals:
        for t in range(2 * a, 2 * b + 1):
            covered[t] = True
    out = []
    t = 0
    while t < 80:
        if covered[t]:
            u = t
            while covered[u + 1]:
                u += 1
            out.append([t // 2, u // 2])
            t = u + 1
        else:
            t += 1
    return out


random.seed(7)
for _ in range(300):
    intervals = []
    for _ in range(random.randint(1, 6)):
        a = random.randint(0, 30)
        intervals.append([a, a + random.randint(0, 6)])
    assert merge([x[:] for x in intervals]) == brute(intervals)
