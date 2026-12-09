def tribonacci(n: int) -> int:  #@1
    if n == 0:  #@2
        return 0  #@2
    if n <= 2:  #@3
        return 1  #@3
    dp = [0] * (n + 1)  #@4
    dp[0] = 0  #@5
    dp[1] = 1  #@6
    dp[2] = 1  #@7
    for i in range(3, n + 1):  #@8
        dp[i] = dp[i - 1] + dp[i - 2] + dp[i - 3]  #@9
    return dp[n]  #@11

# ---- tests (not shown in the app) ----
assert tribonacci(8) == 44
assert tribonacci(12) == 504
assert tribonacci(4) == 4
assert tribonacci(0) == 0
assert tribonacci(1) == 1
assert tribonacci(2) == 1
assert tribonacci(3) == 2
assert tribonacci(25) == 1389537
