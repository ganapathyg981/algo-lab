import heapq


class KthLargest:  #@1
    def __init__(self, k: int, nums: list[int]):  #@5
        # min-heap: the smallest number sits at the root
        self.heap = []  #@3
        self.k = k  #@4,6
        for x in nums:  #@7
            self.add(x)  #@7

    def add(self, val: int) -> int:  #@9
        heapq.heappush(self.heap, val)  #@10
        if len(self.heap) > self.k:  #@11
            heapq.heappop(self.heap)  # drop smallest  #@11
        return self.heap[0]  # the kth largest  #@12

# ---- tests (not shown in the app) ----
def _run(k, nums, stream):
    kl = KthLargest(k, nums)
    return [kl.add(x) for x in stream]


assert _run(3, [4, 5, 8, 2], [3, 5, 10, 9, 4]) == [4, 5, 5, 8, 8]
assert _run(4, [7, 7, 7, 7, 8, 3], [2, 10, 9, 9]) == [7, 7, 7, 8]
assert _run(1, [], [-3, -2, -4, 0, 4]) == [-3, -2, -2, 0, 4]
assert _run(2, [5], [1, 6, 6, 2]) == [1, 5, 6, 6]
assert _run(1, [9], [3]) == [9]

import random

random.seed(18)
for _ in range(200):
    kk = random.randint(1, 4)
    base = [random.randint(-9, 9) for _ in range(random.randint(kk - 1, 6))]
    st = [random.randint(-9, 9) for _ in range(random.randint(1, 6))]
    want = [sorted(base + st[:i + 1], reverse=True)[kk - 1] for i in range(len(st))]
    assert _run(kk, base, st) == want
