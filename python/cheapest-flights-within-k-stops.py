def find_cheapest_price(n: int, flights: list[list[int]], src: int, dst: int, k: int) -> int:  #@1,2
    INF = float("inf")  #@3
    prices = [INF] * n  #@4,5
    prices[src] = 0  #@6
    for round_no in range(k + 1):  #@7
        tmp = prices.copy()  # the copy  #@8
        for f in flights:  # [from, to, cost]  #@9
            frm, to, cost = f[0], f[1], f[2]  #@10
            if prices[frm] == INF:  #@11
                continue  #@11
            if prices[frm] + cost < tmp[to]:  #@12
                tmp[to] = prices[frm] + cost  #@13
        prices = tmp  #@15
    if prices[dst] == INF:  #@17
        return -1  #@17
    return prices[dst]  #@18

# ---- tests (not shown in the app) ----
assert find_cheapest_price(
    4, [[0, 1, 100], [1, 2, 100], [2, 0, 100], [1, 3, 600], [2, 3, 200]], 0, 3, 1) == 700
assert find_cheapest_price(3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 0) == 500
assert find_cheapest_price(3, [[0, 1, 100], [1, 2, 100], [0, 2, 500]], 0, 2, 1) == 200
assert find_cheapest_price(4, [[0, 1, 100], [1, 2, 100], [2, 3, 100]], 0, 3, 1) == -1
assert find_cheapest_price(2, [], 0, 1, 5) == -1
assert find_cheapest_price(2, [[0, 1, 7]], 0, 0, 0) == 0

import random


def _brute(n, flights, at, dst, hops_left):
    if at == dst:
        return 0
    if hops_left == 0:
        return float("inf")
    best = float("inf")
    for a, b, w in flights:
        if a == at:
            best = min(best, w + _brute(n, flights, b, dst, hops_left - 1))
    return best


random.seed(13)
for _ in range(200):
    nn = random.randint(2, 5)
    fl = []
    for a in range(nn):
        for b in range(nn):
            if a != b and random.random() < 0.4:
                fl.append([a, b, random.randint(1, 20)])
    s, d, kk = random.randrange(nn), random.randrange(nn), random.randint(0, 3)
    want = _brute(nn, fl, s, d, kk + 1)
    want = -1 if want == float("inf") else want
    assert find_cheapest_price(nn, fl, s, d, kk) == want, (nn, fl, s, d, kk)
