def sum_subarray_mins(arr: list[int]) -> int:  #@1
    n = len(arr)  #@2
    total = 0  #@3
    stack = []  # indices  #@4
    for i in range(n + 1):  #@5
        x = 0 if i == n else arr[i]  #@6
        while stack and arr[stack[-1]] >= x:  #@7
            j = stack.pop()  #@8
            prev = -1 if not stack else stack[-1]  #@9
            left = j - prev  #@10
            right = i - j  #@11
            total += arr[j] * left * right  #@12
        stack.append(i)  #@14
    return total % 1_000_000_007  #@16

# ---- tests (not shown in the app) ----
assert sum_subarray_mins([3, 1, 2, 4]) == 17
assert sum_subarray_mins([11, 81, 94, 43, 3]) == 444
assert sum_subarray_mins([2, 2, 2]) == 12
assert sum_subarray_mins([5]) == 5
assert sum_subarray_mins([]) == 0
assert sum_subarray_mins([30000] * 30000) == (30000 * 30000 * 30001 // 2) % 1_000_000_007

import random


def _brute(arr):
    return sum(min(arr[i:j + 1]) for i in range(len(arr)) for j in range(i, len(arr)))


for _ in range(300):
    _a = [random.randint(1, 9) for _ in range(random.randint(0, 10))]
    assert sum_subarray_mins(_a) == _brute(_a)
