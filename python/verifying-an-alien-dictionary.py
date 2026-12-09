def is_alien_sorted(words: list[str], order: str) -> bool:  #@1
    rank = [0] * 26  #@2
    for i in range(26):  #@3
        rank[ord(order[i]) - ord("a")] = i  #@4
    for w in range(len(words) - 1):  #@5
        a, b = words[w], words[w + 1]  #@6
        for j in range(len(a)):  #@7
            if j == len(b):  # b ended  #@8
                return False  #@8
            ra = rank[ord(a[j]) - ord("a")]  #@9
            rb = rank[ord(b[j]) - ord("a")]  #@10
            if ra < rb:  # pair is fine  #@11
                break  #@11
            if ra > rb:  # wrong order  #@12
                return False  #@12
    return True  #@15

# ---- tests (not shown in the app) ----
assert is_alien_sorted(["hello", "help", "leet", "leetcode"], "hlabcdefgijkmnopqrstuvwxyz") is True
assert is_alien_sorted(["word", "world", "row"], "worldabcefghijkmnpqstuvxyz") is False
assert is_alien_sorted(["apple", "app"], "abcdefghijklmnopqrstuvwxyz") is False
assert is_alien_sorted(["kiwi"], "zyxwvutsrqponmlkjihgfedcba") is True
assert is_alien_sorted([], "abcdefghijklmnopqrstuvwxyz") is True
assert is_alien_sorted(["app", "app", "apple"], "abcdefghijklmnopqrstuvwxyz") is True

import random

_abc = "abcdefghijklmnopqrstuvwxyz"
for _ in range(300):
    ws = ["".join(random.choice("abc") for _ in range(random.randint(1, 3)))
          for _ in range(random.randint(1, 4))]
    assert is_alien_sorted(ws, _abc) == (ws == sorted(ws))
