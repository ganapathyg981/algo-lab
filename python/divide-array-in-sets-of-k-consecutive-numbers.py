def is_possible_divide(nums: list[int], k: int) -> bool:  #@1
    if len(nums) % k != 0:  #@2
        return False  #@2
    count = {}  # number -> how many are left  #@3
    for x in nums:  #@4
        count[x] = count.get(x, 0) + 1  #@5
    while count:  #@7
        first = min(count)  # smallest number left (Java: TreeMap.firstKey)  #@8
        for c in range(first, first + k):  #@9
            if c not in count:  #@10
                return False  #@10
            if count[c] == 1:  #@11
                del count[c]  #@11
            else:
                count[c] = count[c] - 1  #@12
    return True  #@15

# ---- tests (not shown in the app) ----
assert is_possible_divide([1, 2, 3, 3, 4, 4, 5, 6], 4) is True
assert is_possible_divide([3, 2, 1, 2, 3, 4, 3, 4, 5, 9, 10, 11], 3) is True
assert is_possible_divide([1, 2, 3, 5, 6, 8], 3) is False
assert is_possible_divide([1, 2, 3, 4], 3) is False
assert is_possible_divide([7], 1) is True
assert is_possible_divide([1, 1, 2, 2], 2) is True


def _brute(nums, k):
    if not nums:
        return True
    first = min(nums)
    rest = list(nums)
    for c in range(first, first + k):
        if c not in rest:
            return False
        rest.remove(c)
    return _brute(rest, k)


import random
for _ in range(300):
    k = random.randint(1, 3)
    xs = [random.randint(1, 6) for _ in range(k * random.randint(1, 3))]
    assert is_possible_divide(xs, k) == _brute(xs, k)
