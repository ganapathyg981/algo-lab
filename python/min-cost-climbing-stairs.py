def min_cost_climbing_stairs(cost: list[int]) -> int:  #@1
    n = len(cost)  #@2
    dp = [0] * (n + 1)  #@3
    dp[0] = 0  #@4
    dp[1] = 0  #@5
    for i in range(2, n + 1):  #@6
        via_one = dp[i - 1] + cost[i - 1]  #@7
        via_two = dp[i - 2] + cost[i - 2]  #@8
        dp[i] = min(via_one, via_two)  #@9
    return dp[n]  #@11

# ---- tests (not shown in the app) ----
assert min_cost_climbing_stairs([10, 15, 20]) == 15
assert min_cost_climbing_stairs([1, 100, 1, 1, 1, 100, 1, 1, 100, 1]) == 6
assert min_cost_climbing_stairs([5, 5, 5, 5]) == 10
assert min_cost_climbing_stairs([0, 0]) == 0
assert min_cost_climbing_stairs([3, 1]) == 1
assert min_cost_climbing_stairs([7]) == 0
