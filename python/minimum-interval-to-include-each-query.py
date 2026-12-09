import heapq


def min_interval(intervals: list[list[int]], queries: list[int]) -> list[int]:  #@1
    intervals.sort(key=lambda a: a[0])  #@2
    sorted_queries = queries.copy()  #@3
    sorted_queries.sort()  #@4
    # heap of (size, end): smallest size on top
    heap = []  #@6,7
    res = {}  #@8
    i = 0  #@9
    for q in sorted_queries:  #@10
        while i < len(intervals) and intervals[i][0] <= q:  #@11
            l, r = intervals[i][0], intervals[i][1]  #@12
            heapq.heappush(heap, (r - l + 1, r))  #@13
            i += 1  #@14
        while heap and heap[0][1] < q:  #@16
            heapq.heappop(heap)  # ends before q: useless now  #@17
        res[q] = heap[0][0] if heap else -1  #@18
    ans = [0] * len(queries)  #@20
    for k in range(len(queries)):  #@21
        ans[k] = res[queries[k]]  #@22
    return ans  #@23

# ---- tests (not shown in the app) ----
import random

assert min_interval([[1, 4], [2, 4], [3, 6], [4, 4]], [2, 3, 4, 5]) == [3, 3, 1, 4]
assert min_interval([[2, 3], [2, 5], [1, 8], [10, 11]], [2, 9, 5, 11]) == [2, -1, 4, 2]
assert min_interval([[0, 2], [1, 9], [5, 6]], [6, 1]) == [2, 3]
assert min_interval([[1, 2], [6, 7]], [4, 0, 9]) == [-1, -1, -1]
assert min_interval([], [3]) == [-1]
assert min_interval([[1, 1]], []) == []


def brute(intervals, queries):
    out = []
    for q in queries:
        sizes = [b - a + 1 for a, b in intervals if a <= q <= b]
        out.append(min(sizes) if sizes else -1)
    return out


random.seed(8)
for _ in range(300):
    intervals = []
    for _ in range(random.randint(0, 6)):
        a = random.randint(0, 20)
        intervals.append([a, a + random.randint(0, 8)])
    queries = [random.randint(0, 30) for _ in range(random.randint(0, 6))]
    assert min_interval([x[:] for x in intervals], queries) == brute(intervals, queries)
