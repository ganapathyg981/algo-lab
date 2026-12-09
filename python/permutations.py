def permute(nums: list[int]) -> list[list[int]]:  #@5
    res = []  #@1
    cur = []  #@2
    used = [False] * len(nums)  #@3,6

    def dfs() -> None:  #@11
        if len(cur) == len(nums):  #@12
            res.append(cur[:])  # save a copy  #@13
            return  #@14
        for i in range(len(nums)):  #@16
            if used[i]:  #@17
                continue  # already in cur  #@17
            used[i] = True  # choose  #@18
            cur.append(nums[i])  #@19
            dfs()  # explore  #@20
            cur.pop()  # undo  #@21
            used[i] = False  #@22

    dfs()  #@7
    return res  #@8

# ---- tests (not shown in the app) ----
from itertools import permutations as _perms

assert permute([1, 2, 3]) == [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]
assert permute([0, 1]) == [[0, 1], [1, 0]]
assert permute([7, -2, 4]) == [
    [7, -2, 4], [7, 4, -2], [-2, 7, 4], [-2, 4, 7], [4, 7, -2], [4, -2, 7]]
assert permute([5]) == [[5]]
assert permute([]) == [[]]
assert permute([4, 1, 3, 2]) == [list(p) for p in _perms([4, 1, 3, 2])]
