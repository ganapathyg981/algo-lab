def count_substrings(s: str) -> int:  #@1
    count = 0  #@2
    for i in range(len(s)):  #@3
        l, r = i, i  # middle is the letter at i  #@4
        while l >= 0 and r < len(s) and s[l] == s[r]:  #@5
            count += 1  #@6
            l -= 1  #@7
            r += 1  #@7
        l, r = i, i + 1  # middle is the gap after i  #@9
        while l >= 0 and r < len(s) and s[l] == s[r]:  #@10
            count += 1  #@11
            l -= 1  #@12
            r += 1  #@12
    return count  #@15

# ---- tests (not shown in the app) ----
assert count_substrings("aaa") == 6
assert count_substrings("abc") == 3
assert count_substrings("racecar") == 10
assert count_substrings("a") == 1
assert count_substrings("") == 0
assert count_substrings("abba") == 6

import random

random.seed(9)
for _ in range(300):
    t = "".join(random.choice("ab") for _ in range(random.randint(1, 10)))
    want = sum(1 for i in range(len(t)) for j in range(i + 1, len(t) + 1)
               if t[i:j] == t[i:j][::-1])
    assert count_substrings(t) == want
