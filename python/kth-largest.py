import heapq


def find_kth_largest(nums: list[int], k: int) -> int:  #@1
    # min-heap: the smallest number sits at the root
    heap = []  #@3
    for x in nums:  #@4
        heapq.heappush(heap, x)  # append, then sift up  #@5
        if len(heap) > k:  #@6
            heapq.heappop(heap)  # drop root  #@6
    return heap[0]  #@8

# ---- tests (not shown in the app) ----
assert find_kth_largest([3, 2, 1, 5, 6, 4], 2) == 5
assert find_kth_largest([3, 2, 3, 1, 2, 4, 5, 5, 6], 4) == 4
assert find_kth_largest([7, 2, 9, 4, 1], 1) == 9
assert find_kth_largest([5, 3, 8, 1], 4) == 1
assert find_kth_largest([-1], 1) == -1

import random

random.seed(17)
for _ in range(300):
    a = [random.randint(-9, 9) for _ in range(random.randint(1, 10))]
    kk = random.randint(1, len(a))
    assert find_kth_largest(a, kk) == sorted(a, reverse=True)[kk - 1]
