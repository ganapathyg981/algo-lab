def can_complete_circuit(gas: list[int], cost: list[int]) -> int:  #@1
    total = 0  #@2
    tank = 0  #@2
    start = 0  #@2
    for i in range(len(gas)):  #@3
        gain = gas[i] - cost[i]  #@4
        total += gain  #@5
        tank += gain  #@6
        if tank < 0:  #@7
            start = i + 1  #@8
            tank = 0  #@9
    if total < 0:  #@12
        return -1  #@12
    return start  #@13

# ---- tests (not shown in the app) ----
assert can_complete_circuit([1, 2, 3, 4, 5], [3, 4, 5, 1, 2]) == 3
assert can_complete_circuit([2, 3, 4], [3, 4, 3]) == -1
assert can_complete_circuit([5, 1, 2, 3, 4], [4, 4, 1, 5, 1]) == 4
assert can_complete_circuit([3], [3]) == 0
assert can_complete_circuit([1], [2]) == -1

import random


def _ok(gas, cost, s):
    tank = 0
    for k in range(len(gas)):
        i = (s + k) % len(gas)
        tank += gas[i] - cost[i]
        if tank < 0:
            return False
    return True


random.seed(1)
for _ in range(500):
    m = random.randint(1, 7)
    g = [random.randint(0, 6) for _ in range(m)]
    c = [random.randint(0, 6) for _ in range(m)]
    got = can_complete_circuit(g, c)
    if got == -1:
        assert not any(_ok(g, c, s) for s in range(m))
    else:
        assert _ok(g, c, got)
