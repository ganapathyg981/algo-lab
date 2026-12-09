def is_power_of_four(n: int) -> bool:  #@1
    if n <= 0:  #@2
        return False  #@3
    if (n & (n - 1)) != 0:  #@5
        return False  #@6
    return (n & 0x55555555) != 0  #@8

# ---- tests (not shown in the app) ----
assert is_power_of_four(16) is True
assert is_power_of_four(8) is False
assert is_power_of_four(20) is False
assert is_power_of_four(1) is True
assert is_power_of_four(0) is False
assert is_power_of_four(-4) is False
_powers = {4**e for e in range(16)}
for v in range(-10, 70000):
    assert is_power_of_four(v) == (v in _powers)
assert is_power_of_four(4**15) is True
