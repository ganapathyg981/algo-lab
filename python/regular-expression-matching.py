def is_match(s: str, p: str) -> bool:  #@1
    m, n = len(s), len(p)  #@2
    dp = [[False] * (n + 1) for _ in range(m + 1)]  #@3
    dp[0][0] = True  #@4

    for i in range(m + 1):  #@6
        for j in range(1, n + 1):  #@7
            pc = p[j - 1]  #@8
            if pc == "*":  #@9
                zero = dp[i][j - 2]  #@10
                prev = p[j - 2]  #@11
                more = (i > 0 and dp[i - 1][j]  #@12
                        and (prev == "." or prev == s[i - 1]))  #@13
                dp[i][j] = zero or more  #@14
            else:  #@15
                dp[i][j] = (i > 0 and dp[i - 1][j - 1]  #@16
                            and (pc == "." or pc == s[i - 1]))  #@17
    return dp[m][n]  #@21

# ---- tests (not shown in the app) ----
assert is_match("aab", "c*a*b") is True
assert is_match("ab", ".*") is True
assert is_match("aa", "a") is False
assert is_match("", "a*b*") is True
assert is_match("", "") is True
assert is_match("a", "") is False
assert is_match("mississippi", "mis*is*p*.") is False

import random
import re

random.seed(4)
for _ in range(500):
    word = "".join(random.choice("ab") for _ in range(random.randint(0, 5)))
    pat = ""
    for _ in range(random.randint(0, 4)):
        pat += random.choice("ab.")
        if random.random() < 0.4:
            pat += "*"
    assert is_match(word, pat) == (re.fullmatch(pat, word) is not None), (word, pat)
