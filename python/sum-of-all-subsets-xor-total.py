def subset_xor_sum(nums: list[int]) -> int:  #@1
    return dfs(nums, 0, 0)  #@2


def dfs(nums: list[int], i: int, total: int) -> int:  #@5
    if i == len(nums):  #@6
        return total  #@6
    with_it = dfs(nums, i + 1, total ^ nums[i])  # take  #@7
    without = dfs(nums, i + 1, total)  # skip  #@8
    return with_it + without  #@9

# ---- tests (not shown in the app) ----
import random as _random

assert subset_xor_sum([5, 1, 6]) == 28
assert subset_xor_sum([1, 3]) == 6
assert subset_xor_sum([3, 3, 4]) == 28
assert subset_xor_sum([7]) == 7
assert subset_xor_sum([]) == 0
_random.seed(2)
for _ in range(100):
    _a = [_random.randint(1, 20) for _ in range(_random.randint(1, 8))]
    _want = 0
    for _mask in range(1 << len(_a)):
        _x = 0
        for _i, _v in enumerate(_a):
            if _mask >> _i & 1:
                _x ^= _v
        _want += _x
    assert subset_xor_sum(_a) == _want
