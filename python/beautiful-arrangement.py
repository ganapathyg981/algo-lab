count = 0  #@1
used = []  #@2


def count_arrangement(n: int) -> int:  #@4
    global count, used
    count = 0  # start fresh on every call
    used = [False] * (n + 1)  #@5
    place(1, n)  #@6
    return count  #@7


def place(pos: int, n: int) -> None:  #@10
    global count
    if pos > n:  # every position filled  #@11
        count += 1  #@12
        return  #@13
    for num in range(1, n + 1):  #@15
        if used[num]:  # already placed  #@16
            continue  #@16
        if num % pos != 0 and pos % num != 0:  #@17
            continue  # neither divides the other  #@18
        used[num] = True  # choose  #@19
        place(pos + 1, n)  # explore  #@20
        used[num] = False  # undo  #@21

# ---- tests (not shown in the app) ----
assert count_arrangement(4) == 8
assert count_arrangement(5) == 10
assert count_arrangement(3) == 3
assert count_arrangement(1) == 1
assert count_arrangement(2) == 2

import itertools

for size in range(1, 8):
    want = sum(1 for perm in itertools.permutations(range(1, size + 1))
               if all(v % (i + 1) == 0 or (i + 1) % v == 0 for i, v in enumerate(perm)))
    assert count_arrangement(size) == want
