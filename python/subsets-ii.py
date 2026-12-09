def subsets_with_dup(nums: list[int]) -> list[list[int]]:  #@3
    res = []  #@1

    def backtrack(start: int, cur: list[int]) -> None:  #@9
        res.append(cur[:])  #@10
        for i in range(start, len(nums)):  #@11
            if i > start and nums[i] == nums[i - 1]:  #@12
                continue  #@12
            cur.append(nums[i])  #@13
            backtrack(i + 1, cur)  #@14
            cur.pop()  #@15

    nums.sort()  #@4
    backtrack(0, [])  #@5
    return res  #@6

# ---- tests (not shown in the app) ----
from itertools import combinations as _comb

assert subsets_with_dup([1, 2, 2]) == [[], [1], [1, 2], [1, 2, 2], [2], [2, 2]]
assert subsets_with_dup([2, 1, 2, 2]) == [
    [], [1], [1, 2], [1, 2, 2], [1, 2, 2, 2], [2], [2, 2], [2, 2, 2]]
assert subsets_with_dup([1, 2, 3]) == [[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]
assert subsets_with_dup([5]) == [[], [5]]
assert subsets_with_dup([]) == [[]]
for _a in ([3, 1, 3, 1, 2], [0, 0, 0], [4, 4, 1, 4, 1, 2]):
    _s = sorted(_a)
    _want = sorted({c for n in range(len(_s) + 1) for c in _comb(_s, n)})
    assert [tuple(x) for x in subsets_with_dup(_a[:])] == _want
