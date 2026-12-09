import heapq


class MedianFinder:  #@1
    def __init__(self):
        # small: the lower half, largest on top (max-heap).
        # heapq is a min-heap, so small stores each number negated.
        self.small = []  #@3,4
        # large: the upper half, smallest on top (min-heap)
        self.large = []  #@6

    def add_num(self, num: int) -> None:  #@8
        heapq.heappush(self.small, -num)  #@9
        heapq.heappush(self.large, -heapq.heappop(self.small))  #@10
        if len(self.large) > len(self.small):  #@11
            heapq.heappush(self.small, -heapq.heappop(self.large))  #@12

    def find_median(self) -> float:  #@15
        if len(self.small) > len(self.large):  #@16
            return -self.small[0]  #@17
        return (-self.small[0] + self.large[0]) / 2.0  #@18

# ---- tests (not shown in the app) ----
def _run(nums):
    mf = MedianFinder()
    out = []
    for x in nums:
        mf.add_num(x)
        out.append(mf.find_median())
    return out


assert _run([5, 2, 8, 1, 9, 3]) == [5, 3.5, 5, 3.5, 5, 4]
assert _run([1, 2, 3, 4, 5]) == [1, 1.5, 2, 2.5, 3]
assert _run([-4, 7, 7, -4]) == [-4, 1.5, 7, 1.5]
assert _run([6]) == [6]
assert _run([-1, -2]) == [-1, -1.5]

import random
import statistics

random.seed(14)
for _ in range(200):
    a = [random.randint(-20, 20) for _ in range(random.randint(1, 15))]
    assert _run(a) == [statistics.median(a[:i + 1]) for i in range(len(a))]
