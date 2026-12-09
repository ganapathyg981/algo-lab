import heapq


def is_possible_divide(nums: list[int], k: int) -> bool:  #@1
    if len(nums) % k != 0:  #@2
        return False  #@2
    count = {}  # number -> how many are left  #@3
    heap = []  # min-heap of the different numbers: heap[0] is the smallest  #@3
    for x in nums:  #@4
        if x not in count:  #@5
            heapq.heappush(heap, x)  #@5
        count[x] = count.get(x, 0) + 1  #@5
    while count:  #@7
        first = heap[0]  # smallest number left  #@8
        for c in range(first, first + k):  #@9
            if c not in count:  #@10
                return False  #@10
            if count[c] == 1:  #@11
                del count[c]  #@11
                if c == heap[0]:  #@11
                    heapq.heappop(heap)  #@11
            else:  #@12
                count[c] -= 1  #@12
    return True  #@15

# ---- tests (not shown in the app) ----
assert is_possible_divide([1, 2, 3, 3, 4, 4, 5, 6], 4) is True
assert is_possible_divide([3, 2, 1, 2, 3, 4, 3, 4, 5, 9, 10, 11], 3) is True
assert is_possible_divide([1, 2, 3, 5, 6, 8], 3) is False
assert is_possible_divide([1, 2, 3, 4], 3) is False
assert is_possible_divide([7], 1) is True
assert is_possible_divide([1, 1, 2, 2], 2) is True
assert is_possible_divide([1, 1, 2, 3, 4, 5], 3) is False


def _brute(nums, k):
    """The same greedy, written the slow and obvious way on a plain list."""
    if len(nums) % k != 0:
        return False
    if not nums:
        return True
    first = min(nums)
    rest = list(nums)
    for c in range(first, first + k):
        if c not in rest:
            return False
        rest.remove(c)
    return _brute(rest, k)


def _any_split(nums, k):
    """No greedy at all: try every number as the start of the set that holds nums[0]."""
    if len(nums) % k != 0:
        return False
    if not nums:
        return True
    x = nums[0]
    for first in range(x - k + 1, x + 1):
        rest = list(nums)
        ok = True
        for c in range(first, first + k):
            if c in rest:
                rest.remove(c)
            else:
                ok = False
                break
        if ok and _any_split(rest, k):
            return True
    return False


import random
random.seed(7)
for _ in range(3000):
    k = random.randint(1, 4)
    n = random.randint(1, 12)
    if random.random() < 0.8:
        n = k * random.randint(1, 3)
    xs = [random.randint(0, 7) for _ in range(n)]
    got = is_possible_divide(xs, k)
    assert got == _brute(xs, k), (xs, k)
    assert got == _any_split(xs, k), (xs, k)
