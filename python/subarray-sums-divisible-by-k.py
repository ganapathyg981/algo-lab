def subarrays_div_by_k(nums: list[int], k: int) -> int:  #@1
    count = [0] * k  #@2
    count[0] = 1  #@3
    total, res = 0, 0  #@4
    for n in nums:  #@5
        total += n  #@6
        rem = total % k  # Python's % is never negative for k > 0  #@7
        res += count[rem]  #@8
        count[rem] += 1  #@9
    return res  #@11

# ---- tests (not shown in the app) ----
assert subarrays_div_by_k([2, -5, 3, 4, -6, 1], 5) == 3
assert subarrays_div_by_k([4, 5, 0, -2, -3, 1], 5) == 7
assert subarrays_div_by_k([2, 4, 6, 3], 6) == 3
assert subarrays_div_by_k([5], 9) == 0
assert subarrays_div_by_k([], 3) == 0
assert subarrays_div_by_k([-3], 3) == 1

import random

for _ in range(300):
    arr = [random.randint(-6, 6) for _ in range(random.randint(0, 9))]
    k = random.randint(1, 6)
    want = sum(1 for i in range(len(arr)) for j in range(i, len(arr))
               if sum(arr[i:j + 1]) % k == 0)
    assert subarrays_div_by_k(arr, k) == want
