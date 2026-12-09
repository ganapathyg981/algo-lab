def stone_game(piles: list[int]) -> bool:  #@1
    n = len(piles)  #@2
    dp = [[0] * n for _ in range(n)]  #@3
    for i in range(n):  #@4
        dp[i][i] = piles[i]  #@4
    for length in range(2, n + 1):  #@5
        for i in range(n - length + 1):  #@6
            j = i + length - 1  #@7
            take_left = piles[i] - dp[i + 1][j]  #@8
            take_right = piles[j] - dp[i][j - 1]  #@9
            dp[i][j] = max(take_left, take_right)  #@10
    return dp[0][n - 1] > 0  #@13

# ---- tests (not shown in the app) ----
assert stone_game([5, 3, 4, 5]) is True
assert stone_game([3, 9, 1, 2, 7, 4]) is True
assert stone_game([2, 1]) is True
assert stone_game([1, 5, 1]) is False
assert stone_game([4]) is True
assert stone_game([2, 2]) is False

import random


def _brute(piles, i, j):
    if i > j:
        return 0
    return max(piles[i] - _brute(piles, i + 1, j), piles[j] - _brute(piles, i, j - 1))


random.seed(6)
for _ in range(100):
    ps = [random.randint(1, 9) for _ in range(random.randint(1, 8))]
    assert stone_game(ps) == (_brute(ps, 0, len(ps) - 1) > 0), ps
