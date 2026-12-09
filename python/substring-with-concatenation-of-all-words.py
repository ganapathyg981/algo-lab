def find_substring(s: str, words: list[str]) -> list[int]:  #@1
    res = []  #@2
    w = len(words[0])  #@3
    need = {}  #@4
    for x in words:  #@5
        need[x] = need.get(x, 0) + 1  #@5
    for offset in range(w):  #@6
        have = {}  #@7
        left, count = offset, 0  #@8
        for right in range(offset, len(s) - w + 1, w):  #@9
            word = s[right:right + w]  #@10
            if word not in need:  #@11
                have.clear()  #@12
                count = 0  #@12
                left = right + w  #@13
                continue  #@14
            have[word] = have.get(word, 0) + 1  #@16
            count += 1  #@17
            while have[word] > need[word]:  #@18
                out = s[left:left + w]  #@19
                have[out] -= 1  #@20
                count -= 1  #@21
                left += w  #@22
            if count == len(words):  #@24
                res.append(left)  #@24
    return res  #@27

# ---- tests (not shown in the app) ----
import random
from itertools import permutations

# the Java visits offsets one by one, so answers come grouped by offset: compare sorted
assert sorted(find_substring("abcdabxcdab", ["ab", "cd"])) == [0, 2, 7]
assert sorted(find_substring("ababcdabab", ["ab", "ab", "cd"])) == [0, 2, 4]
assert find_substring("abcxdab", ["ab", "cd"]) == []
assert find_substring("abc", ["ab", "cd", "ef"]) == []
assert find_substring("aaa", ["a"]) == [0, 1, 2]
random.seed(23)
for _ in range(300):
    w = random.randint(1, 2)
    words = ["".join(random.choice("ab") for _ in range(w)) for _ in range(random.randint(1, 3))]
    s = "".join(random.choice("ab") for _ in range(random.randint(0, 12)))
    glued = {"".join(p) for p in permutations(words)}
    size = w * len(words)
    want = [i for i in range(len(s) - size + 1) if s[i:i + size] in glued]
    assert sorted(find_substring(s, words)) == want
