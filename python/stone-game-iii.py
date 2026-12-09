def stone_game_iii(stones: list[int]) -> str:  #@1
    n = len(stones)  #@2
    dp = [0] * (n + 1)  #@3
    for i in range(n - 1, -1, -1):  #@4
        dp[i] = float("-inf")  #@5
        taken = 0  #@6
        for k in range(1, 4):  #@7
            if i + k > n:  #@7
                break  #@7
            taken += stones[i + k - 1]  #@8
            dp[i] = max(dp[i], taken - dp[i + k])  #@9
    if dp[0] > 0:  #@12
        return "Alice"  #@12
    if dp[0] < 0:  #@13
        return "Bob"  #@13
    return "Tie"  #@14

# ---- tests (not shown in the app) ----
assert stone_game_iii([1, 2, 3, 7]) == "Bob"
assert stone_game_iii([1, 2, 3, -9]) == "Alice"
assert stone_game_iii([1, 2, 3, 6]) == "Tie"
assert stone_game_iii([1, 2, 3, -1, -2, -3, 7]) == "Alice"
assert stone_game_iii([-1]) == "Bob"
assert stone_game_iii([0]) == "Tie"

import random
from functools import lru_cache


def _brute(stones):
    @lru_cache(None)
    def go(i):
        if i == len(stones):
            return 0
        return max(sum(stones[i:i + k]) - go(i + k)
                   for k in (1, 2, 3) if i + k <= len(stones))
    d = go(0)
    return "Alice" if d > 0 else "Bob" if d < 0 else "Tie"


random.seed(11)
for _ in range(300):
    st = tuple(random.randint(-6, 6) for _ in range(random.randint(1, 9)))
    assert stone_game_iii(list(st)) == _brute(st)
