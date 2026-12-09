def permute_unique(nums: list[int]) -> list[list[int]]:  #@3
    res = []  #@1

    def backtrack(used: list[bool], perm: list[int]) -> None:  #@9
        if len(perm) == len(nums):  #@10
            res.append(perm[:])  #@11
            return  #@12
        for i in range(len(nums)):  #@14
            if used[i]:  #@15
                continue  #@15
            if i > 0 and nums[i] == nums[i - 1] and not used[i - 1]:  #@16
                continue  #@16
            used[i] = True  #@17
            perm.append(nums[i])  #@18
            backtrack(used, perm)  #@19
            perm.pop()  #@20
            used[i] = False  #@21

    nums.sort()  #@4
    backtrack([False] * len(nums), [])  #@5
    return res  #@6

# ---- tests (not shown in the app) ----
from itertools import permutations as _perms

assert permute_unique([1, 1, 2]) == [[1, 1, 2], [1, 2, 1], [2, 1, 1]]
assert permute_unique([1, 2, 3]) == [
    [1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]
assert permute_unique([2, 2, 2]) == [[2, 2, 2]]
assert permute_unique([7]) == [[7]]
assert permute_unique([]) == [[]]
for _a in ([3, 1, 3, 1], [2, 1, 2, 2, 0], [1, 1, 1, 2, 2]):
    assert permute_unique(_a[:]) == [list(p) for p in sorted(set(_perms(_a)))]
