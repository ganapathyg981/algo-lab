def subsets(nums: list[int]) -> list[list[int]]:  #@4
    res = []  #@1
    cur = []  #@2

    def dfs(i: int) -> None:  #@9
        if i == len(nums):  #@10
            res.append(cur[:])  # save a copy  #@11
            return  #@12
        cur.append(nums[i])  # choose: take it  #@14
        dfs(i + 1)  # explore  #@15
        cur.pop()  # undo  #@16
        dfs(i + 1)  # explore: skip it  #@17

    dfs(0)  #@5
    return res  #@6

# ---- tests (not shown in the app) ----
assert subsets([1, 2, 3]) == [[1, 2, 3], [1, 2], [1, 3], [1], [2, 3], [2], [3], []]
assert subsets([5, 7]) == [[5, 7], [5], [7], []]
assert subsets([0, -4, 9]) == [[0, -4, 9], [0, -4], [0, 9], [0], [-4, 9], [-4], [9], []]
assert subsets([4]) == [[4], []]
assert subsets([]) == [[]]
_r = subsets([1, 2, 3, 4, 5])
assert len(_r) == 32 and len({tuple(x) for x in _r}) == 32
