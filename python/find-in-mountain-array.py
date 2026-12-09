# arr is a MountainArray: arr.get(i) reads one value, arr.length() gives its size
def find_in_mountain_array(target: int, arr: "MountainArray") -> int:  #@1
    n = arr.length()  #@2
    lo, hi = 0, n - 1  #@3
    while lo < hi:  # 1) find the peak  #@4
        mid = (lo + hi) // 2  #@5
        if arr.get(mid) < arr.get(mid + 1):  #@6
            lo = mid + 1  #@6
        else:  #@7
            hi = mid  #@7
    peak = lo  #@9
    i = search(arr, target, 0, peak, True)  # 2) rising side  #@10
    if i != -1:  #@11
        return i  #@11
    return search(arr, target, peak + 1, n - 1, False)  # 3) falling  #@12


def search(arr: "MountainArray", target: int, lo: int, hi: int, rising: bool) -> int:  #@15
    while lo <= hi:  #@16
        mid = (lo + hi) // 2  #@17
        v = arr.get(mid)  #@18
        if v == target:  #@19
            return mid  #@19
        if (v < target) == rising:  #@20
            lo = mid + 1  #@20
        else:  #@21
            hi = mid - 1  #@21
    return -1  #@23

# ---- tests (not shown in the app) ----
import random as _random


class MountainArray:
    def __init__(self, nums):
        self.nums = nums

    def get(self, i):
        return self.nums[i]

    def length(self):
        return len(self.nums)


def _run(nums, target):
    return find_in_mountain_array(target, MountainArray(nums))


assert _run([1, 3, 5, 7, 9, 8, 6, 4, 2, 0], 2) == 8
assert _run([1, 2, 3, 4, 5, 3, 1], 3) == 2
assert _run([0, 1, 2, 4, 2, 1], 3) == -1
assert _run([1, 5, 2], 2) == 2
assert _run([1, 5, 2], 5) == 1
_random.seed(6)
for _ in range(300):
    _vals = _random.sample(range(30), _random.randint(3, 10))
    _peak = max(_vals)
    _rest = [v for v in _vals if v != _peak]
    _k = _random.randint(1, len(_rest) - 1)
    _up = sorted(_rest[:_k])
    _down = sorted(_random.sample(range(_peak), len(_rest) - _k), reverse=True)
    _a = _up + [_peak] + _down
    _t = _random.randint(0, 30)
    assert _run(_a, _t) == (_a.index(_t) if _t in _a else -1), (_a, _t)
