def convert_to_title(n: int) -> str:  #@1
    sb = []  # letters, last one first  #@2
    while n > 0:  #@3
        n -= 1  #@4
        rem = n % 26  #@5
        sb.append(chr(ord("A") + rem))  #@6
        n //= 26  #@7
    return "".join(reversed(sb))  #@9

# ---- tests (not shown in the app) ----
assert convert_to_title(701) == "ZY"
assert convert_to_title(28) == "AB"
assert convert_to_title(26) == "Z"
assert convert_to_title(2147483647) == "FXSHRXW"
assert convert_to_title(1) == "A"
assert convert_to_title(27) == "AA"


def to_number(title):
    num = 0
    for ch in title:
        num = num * 26 + ord(ch) - ord("A") + 1
    return num


for n in range(1, 20000):
    assert to_number(convert_to_title(n)) == n
