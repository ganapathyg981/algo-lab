def reconstruct_queue(people: list[list[int]]) -> list[list[int]]:  #@1
    # tallest first; same height: smaller k first
    people.sort(key=lambda p: (-p[0], p[1]))  #@2,3
    queue = []  #@4
    for p in people:  #@5
        queue.insert(p[1], p)  # insert at index k  #@6
    return queue  #@8

# ---- tests (not shown in the app) ----
assert reconstruct_queue([[7, 0], [4, 4], [7, 1], [5, 0], [6, 1], [5, 2]]) == [
    [5, 0], [7, 0], [5, 2], [6, 1], [4, 4], [7, 1]]
assert reconstruct_queue([[6, 0], [5, 0], [4, 0], [3, 2], [2, 2], [1, 4]]) == [
    [4, 0], [5, 0], [2, 2], [3, 2], [1, 4], [6, 0]]
assert reconstruct_queue([[5, 2], [5, 0], [5, 1]]) == [[5, 0], [5, 1], [5, 2]]
assert reconstruct_queue([[9, 0]]) == [[9, 0]]
assert reconstruct_queue([]) == []

import random

random.seed(9)
for _ in range(300):
    hs = [random.randint(1, 5) for _ in range(random.randint(1, 7))]
    q = [[h, sum(1 for x in hs[:i] if x >= h)] for i, h in enumerate(hs)]
    shuffled = [p[:] for p in q]
    random.shuffle(shuffled)
    assert reconstruct_queue(shuffled) == q
