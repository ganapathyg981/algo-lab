def stone_game_ii(piles: list[int]) -> int:  #@1
    n = len(piles)  #@2
    suffix = [0] * (n + 1)  #@3
    for i in range(n - 1, -1, -1):  #@4
        suffix[i] = suffix[i + 1] + piles[i]  #@5
    dp = [[0] * (n + 1) for _ in range(n)]  #@7
    for i in range(n - 1, -1, -1):  #@8
        for m in range(1, n + 1):  #@9
            if i + 2 * m >= n:  #@10
                dp[i][m] = suffix[i]  #@11
                continue  #@12
            for x in range(1, 2 * m + 1):  #@14
                next_m = max(m, x)  #@15
                mine = suffix[i] - dp[i + x][next_m]  #@16
                dp[i][m] = max(dp[i][m], mine)  #@17
    return dp[0][1]  #@21

# ---- tests (not shown in the app) ----
assert stone_game_ii([2, 7, 9, 4, 4]) == 10
assert stone_game_ii([1, 2, 3, 4, 5, 60]) == 64
assert stone_game_ii([3, 1]) == 4
assert stone_game_ii([5]) == 5
assert stone_game_ii([1, 1, 1]) == 2

import random


def _brute(piles, i, m):
    # most stones the player to move can still collect from piles[i:]
    if i >= len(piles):
        return 0
    rest = sum(piles[i:])
    return max(rest - _brute(piles, i + x, max(m, x)) for x in range(1, 2 * m + 1))


random.seed(7)
for _ in range(100):
    ps = [random.randint(1, 9) for _ in range(random.randint(1, 9))]
    assert stone_game_ii(ps) == _brute(ps, 0, 1), ps
