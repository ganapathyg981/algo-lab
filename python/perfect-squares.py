def num_squares(n: int) -> int:  #@1
    dp = [0] * (n + 1)  #@2
    for i in range(1, n + 1):  #@3
        dp[i] = i  #@4
        j = 1  #@5
        while j * j <= i:  #@5
            dp[i] = min(dp[i], dp[i - j * j] + 1)  #@6
            j += 1  #@5
    return dp[n]  #@9

# ---- tests (not shown in the app) ----
assert num_squares(12) == 3
assert num_squares(13) == 2
assert num_squares(7) == 4
assert num_squares(1) == 1
assert num_squares(0) == 0
assert num_squares(16) == 1
assert num_squares(23) == 4
