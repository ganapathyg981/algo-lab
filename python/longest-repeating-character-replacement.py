def character_replacement(s: str, k: int) -> int:  #@1
    count = [0] * 26  #@2
    left, best = 0, 0  #@3
    for right in range(len(s)):  #@4
        count[ord(s[right]) - ord("A")] += 1  #@5
        while right - left + 1 - max_of(count) > k:  #@6
            count[ord(s[left]) - ord("A")] -= 1  #@7
            left += 1  #@8
        best = max(best, right - left + 1)  #@10
    return best  #@12


def max_of(count: list[int]) -> int:  #@15
    largest = 0  #@16
    for c in count:  #@17
        largest = max(largest, c)  #@17
    return largest  #@18

# ---- tests (not shown in the app) ----
import random

assert character_replacement("AABABBA", 1) == 4
assert character_replacement("ABAB", 2) == 4
assert character_replacement("ABCCBCDA", 2) == 5
assert character_replacement("AABCC", 0) == 2
assert character_replacement("", 2) == 0
assert character_replacement("Z", 0) == 1
random.seed(14)
for _ in range(300):
    s = "".join(random.choice("ABC") for _ in range(random.randint(1, 10)))
    k = random.randint(0, 3)
    want = max(j - i for i in range(len(s)) for j in range(i + 1, len(s) + 1)
               if j - i - max(s[i:j].count(ch) for ch in "ABC") <= k)
    assert character_replacement(s, k) == want
