def longest_palindrome(s: str) -> str:  #@1
    best_l, best_len = 0, 0  #@2
    for i in range(len(s)):  #@3
        l, r = i, i  # middle is the letter at i  #@4
        while l >= 0 and r < len(s) and s[l] == s[r]:  #@5
            if r - l + 1 > best_len:  #@6
                best_l = l  #@6
                best_len = r - l + 1  #@6
            l -= 1  #@7
            r += 1  #@7
        l, r = i, i + 1  # middle is the gap after i  #@9
        while l >= 0 and r < len(s) and s[l] == s[r]:  #@10
            if r - l + 1 > best_len:  #@11
                best_l = l  #@11
                best_len = r - l + 1  #@11
            l -= 1  #@12
            r += 1  #@12
    return s[best_l:best_l + best_len]  #@15

# ---- tests (not shown in the app) ----
assert longest_palindrome("babad") == "bab"
assert longest_palindrome("cbbd") == "bb"
assert longest_palindrome("racecar") == "racecar"
assert longest_palindrome("a") == "a"
assert longest_palindrome("") == ""
assert longest_palindrome("abccba") == "abccba"

import random

random.seed(7)
for _ in range(300):
    t = "".join(random.choice("ab") for _ in range(random.randint(1, 10)))
    got = longest_palindrome(t)
    want = max(len(t[i:j]) for i in range(len(t)) for j in range(i + 1, len(t) + 1)
               if t[i:j] == t[i:j][::-1])
    assert got == got[::-1] and got in t and len(got) == want
