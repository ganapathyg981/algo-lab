# guess(num) is given: 0 when num is the pick, 1 when the pick is higher, -1 when lower
def guess_number(n: int) -> int:  #@1
    lo, hi = 1, n  #@2
    while True:  #@3
        mid = (lo + hi) // 2  #@4
        res = guess(mid)  #@5
        if res == 0:  #@6
            return mid  #@6
        if res == 1:  #@7
            lo = mid + 1  #@7
        else:  #@8
            hi = mid - 1  #@8

# ---- tests (not shown in the app) ----
_pick = 1


def guess(num):
    if num == _pick:
        return 0
    return 1 if _pick > num else -1


def _run(n, pick):
    global _pick
    _pick = pick
    return guess_number(n)


assert _run(10, 6) == 6
assert _run(15, 15) == 15
assert _run(16, 1) == 1
assert _run(1, 1) == 1
for _n in range(1, 40):
    for _p in range(1, _n + 1):
        assert _run(_n, _p) == _p
