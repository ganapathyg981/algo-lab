def partition(s: str) -> list[list[str]]:  #@3
    res = []  #@1

    def backtrack(start: int, parts: list[str]) -> None:  #@8
        if start == len(s):  #@9
            res.append(parts[:])  #@10
            return  #@11
        for end in range(start, len(s)):  #@13
            if not is_palindrome(s, start, end):  #@14
                continue  #@14
            parts.append(s[start:end + 1])  #@15
            backtrack(end + 1, parts)  #@16
            parts.pop()  #@17

    backtrack(0, [])  #@4
    return res  #@5


def is_palindrome(s: str, l: int, r: int) -> bool:  #@21
    while l < r:  #@22
        if s[l] != s[r]:  #@23
            return False  #@23
        l += 1  #@23
        r -= 1  #@23
    return True  #@24

# ---- tests (not shown in the app) ----
assert partition("aab") == [["a", "a", "b"], ["aa", "b"]]
assert partition("abba") == [["a", "b", "b", "a"], ["a", "bb", "a"], ["abba"]]
assert partition("abc") == [["a", "b", "c"]]
assert partition("a") == [["a"]]
assert partition("") == [[]]
assert len(partition("aaaa")) == 8
for _p in partition("abacabad"):
    assert "".join(_p) == "abacabad" and all(x == x[::-1] for x in _p)
