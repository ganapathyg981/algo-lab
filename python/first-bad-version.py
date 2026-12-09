# is_bad_version(v) is given: True when version v is bad  #@1
def first_bad_version(n: int) -> int:  #@2
    lo, hi = 1, n  #@3
    while lo < hi:  #@4
        mid = (lo + hi) // 2  #@5
        if is_bad_version(mid):  #@6
            hi = mid  #@6
        else:  #@7
            lo = mid + 1  #@7
    return lo  #@9

# ---- tests (not shown in the app) ----
_bad = 1


def is_bad_version(v):
    return v >= _bad


def _run(n, bad):
    global _bad
    _bad = bad
    return first_bad_version(n)


assert _run(12, 9) == 9
assert _run(10, 1) == 1
assert _run(8, 8) == 8
assert _run(1, 1) == 1
for _n in range(1, 40):
    for _b in range(1, _n + 1):
        assert _run(_n, _b) == _b
