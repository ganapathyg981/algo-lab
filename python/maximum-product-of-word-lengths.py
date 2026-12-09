def max_product(words: list[str]) -> int:  #@1
    n = len(words)  #@2
    mask = [0] * n  #@3
    for i in range(n):  #@4
        for ch in words[i]:  #@5
            mask[i] |= 1 << (ord(ch) - ord("a"))  #@6
    res = 0  #@9
    for i in range(n):  #@10
        for j in range(i + 1, n):  #@11
            if (mask[i] & mask[j]) == 0:  #@12
                res = max(res, len(words[i]) * len(words[j]))  #@13
    return res  #@17

# ---- tests (not shown in the app) ----
import random

assert max_product(["ghee", "cab", "fad", "hedge", "bead"]) == 15
assert max_product(["a", "ab", "abc", "d", "cd", "bcd"]) == 4
assert max_product(["a", "aa", "aaa"]) == 0
assert max_product(["cab"]) == 0
assert max_product([]) == 0
for _ in range(300):
    words = ["".join(random.choice("abcdef") for _ in range(random.randint(1, 4)))
             for _ in range(random.randint(1, 7))]
    want = 0
    for i in range(len(words)):
        for j in range(i + 1, len(words)):
            if not set(words[i]) & set(words[j]):
                want = max(want, len(words[i]) * len(words[j]))
    assert max_product(words) == want
