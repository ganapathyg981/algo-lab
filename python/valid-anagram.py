def is_anagram(s: str, t: str) -> bool:  #@1
    if len(s) != len(t):  #@2
        return False  #@2
    count = {}  #@3
    for c in s:  #@4
        count[c] = count.get(c, 0) + 1  #@5
    for c in t:  #@7
        left = count.get(c, 0)  #@8
        if left == 0:  #@9
            return False  #@9
        count[c] = left - 1  #@10
    return True  #@12

# ---- tests (not shown in the app) ----
assert is_anagram("anagram", "nagaram") is True
assert is_anagram("rat", "car") is False
assert is_anagram("aacc", "ccac") is False
assert is_anagram("ab", "abc") is False
assert is_anagram("", "") is True

import random

for _ in range(300):
    a = "".join(random.choice("abc") for _ in range(random.randint(0, 5)))
    b = "".join(random.choice("abc") for _ in range(random.randint(0, 5)))
    assert is_anagram(a, b) == (sorted(a) == sorted(b))
