def gcd_of_strings(str1: str, str2: str) -> str:  #@1
    if str1 + str2 != str2 + str1:  #@2
        return ""  #@3
    g = gcd(len(str1), len(str2))  #@5
    return str1[:g]  #@6


def gcd(a: int, b: int) -> int:  #@9
    while b != 0:  #@10
        rem = a % b  #@11
        a = b  #@12
        b = rem  #@13
    return a  #@15

# ---- tests (not shown in the app) ----
import random

assert gcd_of_strings("ABABAB", "ABAB") == "AB"
assert gcd_of_strings("ABCABC", "ABC") == "ABC"
assert gcd_of_strings("ABAB", "ABA") == ""
assert gcd_of_strings("XYXY", "XYXYXYXY") == "XYXY"
assert gcd_of_strings("A", "A") == "A"
assert gcd_of_strings("LEET", "CODE") == ""


def brute(s, t):
    for size in range(min(len(s), len(t)), 0, -1):
        if len(s) % size == 0 and len(t) % size == 0:
            piece = s[:size]
            if piece * (len(s) // size) == s and piece * (len(t) // size) == t:
                return piece
    return ""


random.seed(20)
for _ in range(500):
    if random.random() < 0.6:
        base = "".join(random.choice("AB") for _ in range(random.randint(1, 3)))
        s, t = base * random.randint(1, 4), base * random.randint(1, 4)
    else:
        s = "".join(random.choice("AB") for _ in range(random.randint(1, 6)))
        t = "".join(random.choice("AB") for _ in range(random.randint(1, 6)))
    assert gcd_of_strings(s, t) == brute(s, t)
