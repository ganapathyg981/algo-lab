sides = [0] * 4  #@1


def makesquare(sticks: list[int]) -> bool:  #@3
    global sides
    sides = [0] * 4  # start fresh on every call
    total = 0  #@4
    for s in sticks:  #@5
        total += s  #@5
    if total % 4 != 0:  #@6
        return False  #@6
    sticks.sort()  #@7
    return place(sticks, len(sticks) - 1, total // 4)  #@8


def place(sticks: list[int], i: int, target: int) -> bool:  #@11
    if i < 0:  #@12
        return True  #@12
    for j in range(4):  #@13
        if sides[j] + sticks[i] > target:  #@14
            continue  #@14
        sides[j] += sticks[i]  # choose  #@15
        # explore: place the remaining sticks
        if place(sticks, i - 1, target):  #@17
            return True  #@17
        sides[j] -= sticks[i]  # undo  #@18
        if sides[j] == 0:  #@19
            break  #@19
    return False  #@21

# ---- tests (not shown in the app) ----
assert makesquare([1, 1, 2, 2, 2]) is True
assert makesquare([7, 7, 3, 3, 2, 2, 2, 2]) is True
assert makesquare([3, 3, 3, 3, 4]) is False
assert makesquare([1, 2, 3, 5]) is False
assert makesquare([5, 5, 5, 5]) is True
assert makesquare([2, 2, 2]) is False

import itertools
import random


def _brute(sticks):
    total = sum(sticks)
    if total % 4 != 0:
        return False
    for assign in itertools.product(range(4), repeat=len(sticks)):
        sums = [0] * 4
        for stick, side in zip(sticks, assign):
            sums[side] += stick
        if sums == [total // 4] * 4:
            return True
    return False


for _ in range(150):
    arr = [random.randint(1, 4) for _ in range(random.randint(1, 6))]
    assert makesquare(arr[:]) == _brute(arr), arr
