parent: list[int] = []  #@1


def can_traverse_all_pairs(nums: list[int]) -> bool:  #@3
    global parent
    n = len(nums)  #@4
    if n == 1:  #@5
        return True  #@5
    max_val = 0  #@6
    for x in nums:  #@7
        max_val = max(max_val, x)  #@7
    parent = [0] * (n + max_val + 1)  # slot n + p stands for prime p  #@8
    for i in range(len(parent)):  #@9
        parent[i] = i  #@9
    for i in range(n):  #@10
        x = nums[i]  #@11
        if x == 1:  # 1 shares no prime with anything  #@12
            return False  #@12
        p = 2  #@13
        while p * p <= x:  #@13
            if x % p == 0:  # p is a prime factor  #@14
                union(i, n + p)  #@15
                while x % p == 0:  #@16
                    x //= p  #@16
            p += 1  #@13
        if x > 1:  # what is left is a prime  #@19
            union(i, n + x)  #@19
    root = find(0)  #@21
    for i in range(1, n):  #@22
        if find(i) != root:  #@23
            return False  #@23
    return True  #@24


def find(x: int) -> int:  #@27
    while parent[x] != x:  #@28
        x = parent[x]  #@28
    return x  #@29


def union(a: int, b: int) -> None:  #@32
    parent[find(a)] = find(b)  #@33

# ---- tests (not shown in the app) ----
assert can_traverse_all_pairs([6, 15, 35]) is True
assert can_traverse_all_pairs([4, 3, 12, 8]) is True
assert can_traverse_all_pairs([3, 9, 5]) is False
assert can_traverse_all_pairs([6, 1, 3]) is False
assert can_traverse_all_pairs([1]) is True
assert can_traverse_all_pairs([1, 1]) is False
assert can_traverse_all_pairs([7, 7]) is True

import random
from math import gcd


def _brute(nums):
    n = len(nums)
    seen = {0}
    stack = [0]
    while stack:
        i = stack.pop()
        for j in range(n):
            if j not in seen and gcd(nums[i], nums[j]) > 1:
                seen.add(j)
                stack.append(j)
    return len(seen) == n


random.seed(16)
for _ in range(300):
    ns = [random.randint(1, 60) for _ in range(random.randint(1, 6))]
    assert can_traverse_all_pairs(ns) == _brute(ns), ns
