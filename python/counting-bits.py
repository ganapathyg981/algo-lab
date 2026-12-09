def count_bits(n: int) -> list[int]:  #@1
    dp = [0] * (n + 1)  #@2
    for i in range(1, n + 1):  #@3
        dp[i] = dp[i >> 1] + (i & 1)  #@4
    return dp  #@6

# ---- tests (not shown in the app) ----
assert count_bits(10) == [0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2]
assert count_bits(5) == [0, 1, 1, 2, 1, 2]
assert count_bits(16) == [0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4, 1]
assert count_bits(0) == [0]
assert count_bits(1) == [0, 1]
assert count_bits(1000) == [bin(i).count("1") for i in range(1001)]
