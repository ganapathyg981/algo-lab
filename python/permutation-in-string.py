def check_inclusion(s1: str, s2: str) -> bool:  #@1
    if len(s1) > len(s2):  #@2
        return False  #@2
    need, have = [0] * 26, [0] * 26  #@3
    for c in s1:  #@4
        need[ord(c) - ord("a")] += 1  #@4
    for right in range(len(s2)):  #@5
        have[ord(s2[right]) - ord("a")] += 1  #@6
        left = right - len(s1) + 1  #@7
        if left > 0:  #@8
            have[ord(s2[left - 1]) - ord("a")] -= 1  #@8
        if left >= 0 and need == have:  #@9
            return True  #@9
    return False  #@11

# ---- tests (not shown in the app) ----
import random

assert check_inclusion("ab", "eidbaooo") is True
assert check_inclusion("ab", "eidboaoo") is False
assert check_inclusion("aab", "cbabaab") is True
assert check_inclusion("hello", "ole") is False
assert check_inclusion("a", "a") is True
random.seed(19)
for _ in range(300):
    s1 = "".join(random.choice("abc") for _ in range(random.randint(1, 4)))
    s2 = "".join(random.choice("abc") for _ in range(random.randint(1, 10)))
    want = any(sorted(s2[i:i + len(s1)]) == sorted(s1) for i in range(len(s2) - len(s1) + 1))
    assert check_inclusion(s1, s2) == want
