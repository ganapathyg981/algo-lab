def longest_palindrome_subseq(s: str) -> int:  #@1
    n = len(s)  #@2
    dp = [[0] * n for _ in range(n)]  #@3
    for i in range(n):  #@4
        dp[i][i] = 1  #@4
    for length in range(2, n + 1):  #@5
        for i in range(n - length + 1):  #@6
            j = i + length - 1  #@7
            if s[i] == s[j]:  #@8
                dp[i][j] = dp[i + 1][j - 1] + 2  #@9
            else:  #@10
                dp[i][j] = max(dp[i + 1][j], dp[i][j - 1])  #@11
    return dp[0][n - 1]  #@15

# ---- tests (not shown in the app) ----
assert longest_palindrome_subseq("bbbab") == 4
assert longest_palindrome_subseq("agbdba") == 5
assert longest_palindrome_subseq("abcd") == 1
assert longest_palindrome_subseq("a") == 1
assert longest_palindrome_subseq("aa") == 2
assert longest_palindrome_subseq("ab") == 1

import random

random.seed(22)
for _ in range(200):
    t = "".join(random.choice("abc") for _ in range(random.randint(1, 9)))
    want = 0
    for mask in range(1, 1 << len(t)):
        pick = [t[i] for i in range(len(t)) if mask >> i & 1]
        if pick == pick[::-1]:
            want = max(want, len(pick))
    assert longest_palindrome_subseq(t) == want
