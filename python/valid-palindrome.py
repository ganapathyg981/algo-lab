def is_palindrome(s: str) -> bool:  #@1
    l, r = 0, len(s) - 1  #@2
    while l < r:  #@3
        while l < r and not s[l].isalnum():  #@4
            l += 1  #@4
        while l < r and not s[r].isalnum():  #@5
            r -= 1  #@5
        a = s[l].lower()  #@6
        b = s[r].lower()  #@7
        if a != b:  #@8
            return False  #@8
        l += 1  #@9
        r -= 1  #@10
    return True  #@12

# ---- tests (not shown in the app) ----
assert is_palindrome("Madam,I'm:Adam") is True
assert is_palindrome("Race,a-Car!") is False
assert is_palindrome(".,!") is True
assert is_palindrome("0P") is False
assert is_palindrome("") is True
assert is_palindrome("A man, a plan, a canal: Panama") is True

import random

for _ in range(300):
    s = "".join(random.choice("abAB1 ,.") for _ in range(random.randint(0, 9)))
    clean = [ch.lower() for ch in s if ch.isalnum()]
    assert is_palindrome(s) == (clean == clean[::-1])
