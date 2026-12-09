def generate_palindromes(s: str) -> list[str]:  #@4
    res = []  #@1
    count = [0] * 26  #@2
    for ch in s:  #@5
        count[ord(ch) - ord("a")] += 1  #@5
    mid = ""  #@6
    half = 0  #@7
    for c in range(26):  #@8
        if count[c] % 2 == 1:  #@9
            if mid:  #@10
                return res  # 2nd odd  #@10
            mid = chr(ord("a") + c)  #@11
        count[c] //= 2  # keep one of each pair  #@13
        half += count[c]  #@14

    def dfs(left: list[str]) -> None:  #@20
        if len(left) == half:  #@21
            right = "".join(reversed(left))  #@22,23
            res.append("".join(left) + mid + right)  #@24
            return  #@25
        for c in range(26):  #@27
            if count[c] == 0:  #@28
                continue  # none left  #@28
            count[c] -= 1  # choose  #@29
            left.append(chr(ord("a") + c))  #@30
            dfs(left)  # explore  #@31
            left.pop()  # undo  #@32
            count[c] += 1  #@33

    dfs([])  #@16
    return res  #@17

# ---- tests (not shown in the app) ----
from itertools import permutations as _perms

assert generate_palindromes("aabbc") == "abcba bacab".split()
assert generate_palindromes("racecar") == (
    "acrerca arcecra carerac craearc racecar rcaeacr".split())
assert generate_palindromes("aaaabb") == "aabbaa abaaba baaaab".split()
assert generate_palindromes("abc") == []
assert generate_palindromes("a") == ["a"]
assert generate_palindromes("") == [""]
for _s in ["aabb", "aab", "abab", "aabbcc", "abcd", "aaab", "zzz"]:
    _want = sorted({"".join(p) for p in _perms(_s) if p == p[::-1]})
    assert generate_palindromes(_s) == _want, _s
