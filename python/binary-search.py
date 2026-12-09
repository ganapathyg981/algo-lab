def search(nums: list[int], target: int) -> int:  #@1
    lo, hi = 0, len(nums) - 1  #@2
    while lo <= hi:  #@3
        mid = (lo + hi) // 2  #@4
        if nums[mid] == target:  #@5
            return mid  #@5
        if nums[mid] < target:  #@6
            lo = mid + 1  #@6
        else:  #@7
            hi = mid - 1  #@7
    return -1  #@9

# ---- tests (not shown in the app) ----
assert search([1, 3, 5, 7, 9, 11, 13, 15, 17, 19], 13) == 6
assert search([2, 4, 6, 8, 10, 12, 14], 5) == -1
assert search([-8, -3, 0, 4, 9, 21, 30, 42], -8) == 0
assert search([], 1) == -1
assert search([4], 4) == 0
_a = list(range(-20, 40, 3))
for _t in range(-25, 45):
    assert search(_a, _t) == (_a.index(_t) if _t in _a else -1)
