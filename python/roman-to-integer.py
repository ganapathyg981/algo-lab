def roman_to_int(s: str) -> int:  #@1
    value = {  #@2
        "I": 1, "V": 5,  #@3
        "X": 10, "L": 50,  #@4
        "C": 100, "D": 500,  #@5
        "M": 1000,  #@6
    }
    total = 0  #@7
    for i in range(len(s)):  #@8
        cur = value[s[i]]  #@9
        last = i + 1 == len(s)  #@10
        if not last and cur < value[s[i + 1]]:  #@11
            total -= cur  #@12
        else:  #@13
            total += cur  #@14
    return total  #@17

# ---- tests (not shown in the app) ----
assert roman_to_int("MCMXCIV") == 1994
assert roman_to_int("LVIII") == 58
assert roman_to_int("XLIX") == 49
assert roman_to_int("V") == 5
assert roman_to_int("III") == 3


def _to_roman(num):
    pairs = [(1000, "M"), (900, "CM"), (500, "D"), (400, "CD"), (100, "C"), (90, "XC"),
             (50, "L"), (40, "XL"), (10, "X"), (9, "IX"), (5, "V"), (4, "IV"), (1, "I")]
    out = ""
    for v, sym in pairs:
        while num >= v:
            out += sym
            num -= v
    return out


for num in range(1, 4000):
    assert roman_to_int(_to_roman(num)) == num
