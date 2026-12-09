def valid_palindrome(s: str) -> bool:  #@1
    l, r = 0, len(s) - 1  #@2
    while l < r:  #@3
        if s[l] != s[r]:  #@4
            return is_pal(s, l + 1, r) or is_pal(s, l, r - 1)  #@5
        l += 1  #@6
        r -= 1  #@7
    return True  #@9


def is_pal(s: str, l: int, r: int) -> bool:  #@12
    while l < r:  #@13
        if s[l] != s[r]:  #@14
            return False  #@14
        l += 1  #@15
        r -= 1  #@16
    return True  #@18

# ---- tests (not shown in the app) ----
assert valid_palindrome("racecbar") is True
assert valid_palindrome("abca") is True
assert valid_palindrome("abcdea") is False
assert valid_palindrome("level") is True
assert valid_palindrome("") is True
assert valid_palindrome("ab") is True

import random

for _ in range(300):
    s = "".join(random.choice("abc") for _ in range(random.randint(0, 9)))
    want = s == s[::-1] or any(
        (s[:i] + s[i + 1:]) == (s[:i] + s[i + 1:])[::-1] for i in range(len(s)))
    assert valid_palindrome(s) == want
