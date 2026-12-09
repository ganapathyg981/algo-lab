def longest_unique(s: str) -> str:  #@1
    last = {}  #@2
    left, best_start, best_len = 0, 0, 0  #@3
    for right in range(len(s)):  #@4
        c = s[right]  #@5
        if c in last and last[c] >= left:  #@6
            left = last[c] + 1  #@7
        last[c] = right  #@9
        if right - left + 1 > best_len:  #@10
            best_len = right - left + 1  #@11
            best_start = left  #@12
    return s[best_start:best_start + best_len]  #@15

# ---- tests (not shown in the app) ----
import random

assert longest_unique("abcabcbb") == "abc"
assert longest_unique("pwwkew") == "wke"
assert longest_unique("abba") == "ab"
assert longest_unique("bbbbb") == "b"
assert longest_unique("abcdef") == "abcdef"
assert longest_unique("") == ""
random.seed(15)
for _ in range(300):
    s = "".join(random.choice("abcd") for _ in range(random.randint(0, 10)))
    want = ""
    for i in range(len(s)):
        for j in range(i + 1, len(s) + 1):
            if len(set(s[i:j])) == j - i and j - i > len(want):
                want = s[i:j]
    got = longest_unique(s)
    assert len(got) == len(want) and got in s and len(set(got)) == len(got)
