def num_rescue_boats(people: list[int], limit: int) -> int:  #@1
    people.sort()  #@2
    l, r = 0, len(people) - 1  #@3
    boats = 0  #@4
    while l <= r:  #@5
        if people[l] + people[r] <= limit:  #@6
            l += 1  #@6
        r -= 1  #@7
        boats += 1  #@8
    return boats  #@10

# ---- tests (not shown in the app) ----
assert num_rescue_boats([5, 1, 4, 2, 7, 3, 6], 8) == 4
assert num_rescue_boats([3, 2, 2, 1], 3) == 3
assert num_rescue_boats([3, 5, 3, 4], 5) == 4
assert num_rescue_boats([4], 5) == 1
assert num_rescue_boats([], 5) == 0
assert num_rescue_boats([1, 1], 2) == 1

import random
from functools import lru_cache


def _brute(people, limit):
    @lru_cache(None)
    def go(left):
        if not left:
            return 0
        first, rest = left[0], left[1:]
        best = 1 + go(rest)
        for j in range(len(rest)):
            if first + rest[j] <= limit:
                best = min(best, 1 + go(rest[:j] + rest[j + 1:]))
        return best
    return go(tuple(people))


for _ in range(200):
    limit = random.randint(3, 9)
    people = [random.randint(1, limit) for _ in range(random.randint(0, 7))]
    assert num_rescue_boats(people[:], limit) == _brute(people, limit)
