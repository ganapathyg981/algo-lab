def min_extra_char(s: str, dictionary: list[str]) -> int:  #@1
    words = set(dictionary)  #@2
    n = len(s)  #@3
    dp = [0] * (n + 1)  #@4
    for i in range(n - 1, -1, -1):  #@5
        dp[i] = 1 + dp[i + 1]  #@6
        for j in range(i, n):  #@7
            if s[i:j + 1] in words:  #@8
                dp[i] = min(dp[i], dp[j + 1])  #@9
    return dp[0]  #@12

# ---- tests (not shown in the app) ----
assert min_extra_char("leetscode", ["leet", "code", "leetcode"]) == 1
assert min_extra_char("abcdexy", ["abc", "abcde", "dexy"]) == 0
assert min_extra_char("catsanddog", ["cat", "cats", "and", "sand", "dog"]) == 0
assert min_extra_char("xyz", ["ab", "cd"]) == 3
assert min_extra_char("", ["a"]) == 0
assert min_extra_char("sayhelloworld", ["hello", "world"]) == 3
