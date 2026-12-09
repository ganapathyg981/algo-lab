def merge_triplets(triplets: list[list[int]], target: list[int]) -> bool:  #@1
    found = [False] * 3  #@2
    for t in triplets:  #@3
        if t[0] > target[0] or t[1] > target[1] or t[2] > target[2]:  #@4,5
            continue  #@5
        for k in range(3):  #@6
            if t[k] == target[k]:  #@7
                found[k] = True  #@7
    return found[0] and found[1] and found[2]  #@10

# ---- tests (not shown in the app) ----
assert merge_triplets([[2, 5, 3], [1, 8, 4], [1, 7, 5]], [2, 7, 5]) is True
assert merge_triplets([[3, 4, 5], [4, 5, 6], [1, 2, 2]], [3, 2, 5]) is False
assert merge_triplets([[2, 5, 3], [2, 3, 4], [1, 2, 5], [5, 2, 3]], [5, 5, 5]) is True
assert merge_triplets([[4, 4, 4]], [4, 4, 4]) is True
assert merge_triplets([], [1, 1, 1]) is False
assert merge_triplets([[1, 1, 2]], [1, 1, 1]) is False
