def find_anagrams(s: str, p: str) -> list[int]:  #@1
    res = []  #@2
    if len(p) > len(s):  #@3
        return res  #@3
    need, have = [0] * 26, [0] * 26  #@4
    for c in p:  #@5
        need[ord(c) - ord("a")] += 1  #@5
    for right in range(len(s)):  #@6
        have[ord(s[right]) - ord("a")] += 1  #@7
        left = right - len(p) + 1  #@8
        if left > 0:  #@9
            have[ord(s[left - 1]) - ord("a")] -= 1  #@9
        if left >= 0 and need == have:  #@10
            res.append(left)  #@10
    return res  #@12

# ---- tests (not shown in the app) ----
import random

assert find_anagrams("cbaebabacd", "abc") == [0, 6]
assert find_anagrams("abab", "ab") == [0, 1, 2]
assert find_anagrams("banana", "aab") == []
assert find_anagrams("ab", "abc") == []
assert find_anagrams("a", "a") == [0]
random.seed(12)
for _ in range(300):
    s = "".join(random.choice("abc") for _ in range(random.randint(1, 12)))
    p = "".join(random.choice("abc") for _ in range(random.randint(1, 4)))
    want = [i for i in range(len(s) - len(p) + 1) if sorted(s[i:i + len(p)]) == sorted(p)]
    assert find_anagrams(s, p) == want
