def find_closest_elements(arr: list[int], k: int, x: int) -> list[int]:  #@1
    left, right = 0, len(arr) - 1  #@2
    while right - left + 1 > k:  #@3
        if abs(arr[left] - x) <= abs(arr[right] - x):  #@4
            right -= 1  #@4
        else:  #@5
            left += 1  #@5
    result = []  #@7
    for i in range(left, right + 1):  #@8
        result.append(arr[i])  #@8
    return result  #@9

# ---- tests (not shown in the app) ----
assert find_closest_elements([1, 3, 5, 7, 9, 11, 13, 15], 3, 8) == [5, 7, 9]
assert find_closest_elements([1, 2, 3, 4, 5], 4, 3) == [1, 2, 3, 4]
assert find_closest_elements([1, 2, 4, 6, 7, 9], 2, 20) == [7, 9]
assert find_closest_elements([2, 4, 6], 3, 5) == [2, 4, 6]
assert find_closest_elements([1, 2, 3, 4, 5], 4, -1) == [1, 2, 3, 4]
assert find_closest_elements([5], 1, 0) == [5]

import random

for _ in range(300):
    arr = sorted(random.randint(0, 20) for _ in range(random.randint(1, 9)))
    k = random.randint(1, len(arr))
    x = random.randint(-3, 23)
    want = sorted(sorted(arr, key=lambda v: (abs(v - x), v))[:k])
    assert find_closest_elements(arr, k, x) == want
