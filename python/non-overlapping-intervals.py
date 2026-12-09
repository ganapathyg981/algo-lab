def erase_overlap_intervals(intervals: list[list[int]]) -> int:  #@1
    intervals.sort(key=lambda a: a[1])  #@2
    removed = 0  #@3
    prev_end = intervals[0][1]  # keep the first  #@4
    for i in range(1, len(intervals)):  #@5
        if intervals[i][0] < prev_end:  #@6
            removed += 1  # overlaps the last kept  #@7
        else:  #@8
            prev_end = intervals[i][1]  # keep it  #@9
    return removed  #@12

# ---- tests (not shown in the app) ----
import random

assert erase_overlap_intervals([[0, 10], [1, 3], [3, 5], [6, 8], [8, 11]]) == 1
assert erase_overlap_intervals([[1, 2], [2, 3], [3, 4], [1, 3]]) == 1
assert erase_overlap_intervals([[1, 2], [1, 2], [1, 2]]) == 2
assert erase_overlap_intervals([[1, 2], [2, 3]]) == 0
assert erase_overlap_intervals([[4, 9]]) == 0


def brute(intervals):
    n = len(intervals)
    best = 0
    for mask in range(1 << n):
        kept = sorted(intervals[i] for i in range(n) if mask >> i & 1)
        if all(kept[j][1] <= kept[j + 1][0] for j in range(len(kept) - 1)):
            best = max(best, len(kept))
    return n - best


random.seed(12)
for _ in range(200):
    intervals = []
    for _ in range(random.randint(1, 7)):
        a = random.randint(0, 15)
        intervals.append([a, a + random.randint(1, 6)])
    assert erase_overlap_intervals([x[:] for x in intervals]) == brute(intervals)
