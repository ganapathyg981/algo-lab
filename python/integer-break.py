def integer_break(n: int) -> int:  #@1
    dp = [0] * (n + 1)  #@2
    for i in range(2, n + 1):  #@3
        for j in range(1, i):  #@4
            rest = max(i - j, dp[i - j])  #@5
            dp[i] = max(dp[i], j * rest)  #@6
    return dp[n]  #@9

# ---- tests (not shown in the app) ----
assert integer_break(10) == 36
assert integer_break(7) == 12
assert integer_break(4) == 4
assert integer_break(2) == 1
assert integer_break(3) == 2
assert integer_break(8) == 18
