def daily_temperatures(temps: list[int]) -> list[int]:  #@1
    n = len(temps)  #@2
    res = [0] * n  # all 0 at first  #@3
    stack = []  #@4
    for i in range(n):  #@5
        while stack and temps[stack[-1]] < temps[i]:  #@6
            j = stack.pop()  #@7
            res[j] = i - j  #@8
        stack.append(i)  #@10
    return res  #@12

# ---- tests (not shown in the app) ----
assert daily_temperatures([73, 74, 75, 71, 69, 72, 76, 73]) == [1, 1, 4, 2, 1, 1, 0, 0]
assert daily_temperatures([30, 40, 50, 60]) == [1, 1, 1, 0]
assert daily_temperatures([90, 80, 70, 60]) == [0, 0, 0, 0]
assert daily_temperatures([70, 70, 75, 70, 71]) == [2, 1, 0, 1, 0]
assert daily_temperatures([]) == []
assert daily_temperatures([5]) == [0]

import random


def _brute(temps):
    res = [0] * len(temps)
    for i in range(len(temps)):
        for j in range(i + 1, len(temps)):
            if temps[j] > temps[i]:
                res[i] = j - i
                break
    return res


for _ in range(300):
    _t = [random.randint(30, 40) for _ in range(random.randint(0, 12))]
    assert daily_temperatures(_t) == _brute(_t)
