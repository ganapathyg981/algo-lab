def hamming_weight(n: int) -> int:  #@1
    res = 0  #@2
    while n != 0:  #@3
        n = n & (n - 1)  #@4
        res += 1  #@5
    return res  #@7

# ---- tests (not shown in the app) ----
assert hamming_weight(44) == 3
assert hamming_weight(11) == 3
assert hamming_weight(255) == 8
assert hamming_weight(0) == 0
assert hamming_weight(2**31 - 1) == 31
for v in range(3000):
    assert hamming_weight(v) == bin(v).count("1")
