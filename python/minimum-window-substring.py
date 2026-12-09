def min_window(s: str, t: str) -> str:  #@1
    need, window = [0] * 128, [0] * 128  #@2
    required = 0  #@3
    for ch in t:  #@4
        c = ord(ch)  #@4
        if need[c] == 0:  #@5
            required += 1  #@5
        need[c] += 1  #@6
    have, left, best_start, best_len = 0, 0, 0, float("inf")  #@8
    for right in range(len(s)):  #@9
        c = ord(s[right])  #@10
        window[c] += 1  #@11
        if need[c] > 0 and window[c] == need[c]:  #@12
            have += 1  #@12
        while have == required:  #@13
            if right - left + 1 < best_len:  #@14
                best_len = right - left + 1  #@15
                best_start = left  #@16
            d = ord(s[left])  #@18
            window[d] -= 1  #@19
            if need[d] > 0 and window[d] < need[d]:  #@20
                have -= 1  #@20
            left += 1  #@21
    return "" if best_len == float("inf") else s[best_start:best_start + best_len]  #@24

# ---- tests (not shown in the app) ----
import random
from collections import Counter

assert min_window("ADOBECODEBANC", "ABC") == "BANC"
assert min_window("BBAACAB", "AAB") == "BAA"
assert min_window("ABAACBAB", "ABC") == "ACB"
assert min_window("a", "aa") == ""
assert min_window("a", "a") == "a"
random.seed(18)
for _ in range(300):
    s = "".join(random.choice("ABC") for _ in range(random.randint(1, 10)))
    t = "".join(random.choice("ABC") for _ in range(random.randint(1, 4)))
    want = ""
    for size in range(1, len(s) + 1):
        hits = [s[i:i + size] for i in range(len(s) - size + 1)
                if not Counter(t) - Counter(s[i:i + size])]
        if hits:
            want = hits[0]
            break
    assert min_window(s, t) == want, (s, t)
