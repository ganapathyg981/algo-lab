def majority_element(nums: list[int]) -> list[int]:  #@1
    a, b, count_a, count_b = 0, 0, 0, 0  #@2
    for n in nums:  #@3
        if count_a > 0 and n == a:  #@4
            count_a += 1  #@4
        elif count_b > 0 and n == b:  #@5
            count_b += 1  #@5
        elif count_a == 0:  #@6
            a = n  #@6
            count_a = 1  #@6
        elif count_b == 0:  #@7
            b = n  #@7
            count_b = 1  #@7
        else:  #@8
            count_a -= 1  #@8
            count_b -= 1  #@8
    res = []  #@10
    count_a, count_b = 0, 0  #@11
    for n in nums:  #@12
        if n == a:  #@13
            count_a += 1  #@13
        elif n == b:  #@14
            count_b += 1  #@14
    if count_a > len(nums) // 3:  #@16
        res.append(a)  #@16
    if count_b > len(nums) // 3:  #@17
        res.append(b)  #@17
    return res  #@18

# ---- tests (not shown in the app) ----
assert majority_element([2, 5, 2, 7, 5, 2, 5, 9, 2, 5]) == [2, 5]
assert majority_element([3, 1, 3, 4, 3, 2, 3]) == [3]
assert majority_element([1, 2, 3, 4, 5, 6]) == []
assert majority_element([7]) == [7]
assert majority_element([]) == []
assert majority_element([0, 0, 0]) == [0]

import random

for _ in range(500):
    arr = [random.randint(0, 3) for _ in range(random.randint(0, 10))]
    want = sorted(v for v in set(arr) if arr.count(v) > len(arr) // 3)
    assert sorted(majority_element(arr)) == want, arr
