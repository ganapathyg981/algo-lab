def max_turbulence_size(arr: list[int]) -> int:  #@1
    best = 1  #@2
    length = 1  #@2
    prev = 0  #@2
    for i in range(1, len(arr)):  #@3
        # sign of the change: 1 = up, -1 = down, 0 = flat
        direction = (arr[i] > arr[i - 1]) - (arr[i] < arr[i - 1])  #@4
        if direction == 0:  #@5
            length = 1  #@5
        elif direction == -prev:  #@6
            length += 1  #@6
        else:  #@7
            length = 2  #@7
        prev = direction  #@8
        best = max(best, length)  #@9
    return best  #@11

# ---- tests (not shown in the app) ----
assert max_turbulence_size([9, 4, 2, 10, 7, 8, 8, 1, 9]) == 5
assert max_turbulence_size([4, 8, 12, 16]) == 2
assert max_turbulence_size([7, 7, 7]) == 1
assert max_turbulence_size([42]) == 1
assert max_turbulence_size([1, 2, 1, 2, 1]) == 5

import random


def _brute(a):
    best = 1
    for i in range(len(a)):
        for j in range(i + 1, len(a)):
            d = [a[k + 1] - a[k] for k in range(i, j)]
            if all(x != 0 for x in d) and all(d[k] * d[k + 1] < 0 for k in range(len(d) - 1)):
                best = max(best, j - i + 1)
    return best


random.seed(5)
for _ in range(400):
    a = [random.randint(0, 4) for _ in range(random.randint(1, 9))]
    assert max_turbulence_size(a) == _brute(a)
