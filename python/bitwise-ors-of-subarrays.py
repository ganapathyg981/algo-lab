def subarray_bitwise_ors(arr: list[int]) -> int:  #@1
    res = set()  #@2
    cur = set()  #@3
    for x in arr:  #@4
        nxt = set()  #@5
        nxt.add(x)  #@6
        for y in cur:  #@7
            nxt.add(y | x)  #@8
        cur = nxt  #@10
        res.update(cur)  #@11
    return len(res)  #@13

# ---- tests (not shown in the app) ----
import random

assert subarray_bitwise_ors([1, 2, 4, 2]) == 6
assert subarray_bitwise_ors([1, 1, 2]) == 3
assert subarray_bitwise_ors([8, 4, 6, 1, 3]) == 9
assert subarray_bitwise_ors([0]) == 1
assert subarray_bitwise_ors([]) == 0
for _ in range(300):
    arr = [random.randint(0, 63) for _ in range(random.randint(1, 10))]
    seen = set()
    for i in range(len(arr)):
        acc = 0
        for j in range(i, len(arr)):
            acc |= arr[j]
            seen.add(acc)
    assert subarray_bitwise_ors(arr) == len(seen)
