def two_sum(nums: list[int], target: int) -> list[int]:  #@1
    seen = {}  #@2
    for i, x in enumerate(nums):  #@3
        need = target - x  #@4
        if need in seen:  #@5
            return [seen[need], i]  #@6
        seen[x] = i  #@8
    return []  #@10

# ---- tests (not shown in the app) ----
assert two_sum([2, 11, 7, 15], 9) == [0, 2]
assert two_sum([3, 2, 4], 6) == [1, 2]
assert two_sum([4, 9, 1, 6, 12, 3, 8, 5], 17) == [1, 6]
assert two_sum([3, 3], 6) == [0, 1]
assert two_sum([1, 2], 7) == []
assert two_sum([], 0) == []
