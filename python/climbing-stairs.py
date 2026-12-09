def climb_stairs(n: int) -> int:  #@1
    if n <= 1:  #@2
        return 1  #@2
    dp = [0] * (n + 1)  #@3
    dp[0] = 1  #@4
    dp[1] = 1  #@5
    for i in range(2, n + 1):  #@6
        dp[i] = dp[i - 1] + dp[i - 2]  #@7
    return dp[n]  #@9

# ---- tests (not shown in the app) ----
assert climb_stairs(6) == 13
assert climb_stairs(10) == 89
assert climb_stairs(2) == 2
assert climb_stairs(1) == 1
assert climb_stairs(0) == 1
assert climb_stairs(3) == 3
