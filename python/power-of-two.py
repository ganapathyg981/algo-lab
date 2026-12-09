def is_power_of_two(n: int) -> bool:  #@1
    if n <= 0:  #@2
        return False  #@3
    return (n & (n - 1)) == 0  #@5

# ---- tests (not shown in the app) ----
assert is_power_of_two(16) is True
assert is_power_of_two(12) is False
assert is_power_of_two(1) is True
assert is_power_of_two(0) is False
assert is_power_of_two(-8) is False
_powers = {2**e for e in range(31)}
for v in range(-10, 70000):
    assert is_power_of_two(v) == (v in _powers)
