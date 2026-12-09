def combination_sum4(nums: list[int], target: int) -> int:  #@1
    dp = [0] * (target + 1)  #@2
    dp[0] = 1  #@3
    for i in range(1, target + 1):  #@4
        for num in nums:  #@5
            if num <= i:  #@6
                dp[i] += dp[i - num]  #@7
    return dp[target]  #@11

# ---- tests (not shown in the app) ----
assert combination_sum4([1, 2, 3], 4) == 7
assert combination_sum4([2, 3], 7) == 3
assert combination_sum4([1, 2], 6) == 13
assert combination_sum4([9], 3) == 0
assert combination_sum4([1], 5) == 1
assert combination_sum4([3], 3) == 1
