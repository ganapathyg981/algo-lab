def top_k_frequent(nums: list[int], k: int) -> list[int]:  #@1
    count = {}  #@2
    for x in nums:  #@3
        count[x] = count.get(x, 0) + 1  #@4
    bucket = [[] for _ in range(len(nums) + 1)]  #@6,7,8
    for x in count:  #@10
        bucket[count[x]].append(x)  #@11
    res = [0] * k  #@13
    filled = 0  #@14
    for f in range(len(nums), 0, -1):  #@15
        if filled >= k:  #@15
            break  #@15
        for x in bucket[f]:  #@16
            if filled == k:  #@17
                break  #@17
            res[filled] = x  #@18
            filled += 1  #@19
    return res  #@22

# ---- tests (not shown in the app) ----
assert top_k_frequent([1, 1, 1, 2, 2, 3], 2) == [1, 2]
assert top_k_frequent([4, 7, 4, 9, 7, 4, 5, 7, 4, 9], 3) == [4, 7, 9]
assert top_k_frequent([5], 1) == [5]
assert top_k_frequent([3, 8, 3, 8, 6, 6, 6, 2], 3) == [6, 3, 8]
assert top_k_frequent([1, 2, 2], 1) == [2]

import random

for _ in range(300):
    arr = [random.randint(0, 5) for _ in range(random.randint(1, 12))]
    k = random.randint(1, len(set(arr)))
    got = top_k_frequent(arr, k)
    assert len(set(got)) == k
    rest = set(arr) - set(got)
    assert all(arr.count(g) >= arr.count(r) for g in got for r in rest)
