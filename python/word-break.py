def word_break(s: str, word_dict: list[str]) -> bool:  #@1
    n = len(s)  #@2
    dp = [False] * (n + 1)  #@3
    dp[0] = True  #@4
    for i in range(1, n + 1):  #@5
        for w in word_dict:  #@6
            start = i - len(w)  #@7
            if start >= 0 and dp[start] and s[start:i] == w:  #@8
                dp[i] = True  #@9
                break  #@10
    return dp[n]  #@14

# ---- tests (not shown in the app) ----
assert word_break("leetcode", ["leet", "code"]) is True
assert word_break("catsandog", ["cats", "dog", "sand", "and", "cat"]) is False
assert word_break("catdogcat", ["cat", "dog"]) is True
assert word_break("a", ["b"]) is False
assert word_break("", ["a"]) is True
assert word_break("aaaaaaa", ["aaaa", "aaa"]) is True
