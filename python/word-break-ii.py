def word_break(s: str, word_dict: list[str]) -> list[str]:  #@3,4
    res = []  #@1
    words = set(word_dict)  #@5

    def backtrack(start: int, cur: list[str]) -> None:  #@10,11
        if start == len(s):  #@12
            res.append(" ".join(cur))  #@13
            return  #@14
        for end in range(start + 1, len(s) + 1):  #@16
            piece = s[start:end]  #@17
            if piece not in words:  #@18
                continue  #@18
            cur.append(piece)  # choose  #@19
            backtrack(end, cur)  # explore  #@20
            cur.pop()  # undo  #@21

    backtrack(0, [])  #@6
    return res  #@7

# ---- tests (not shown in the app) ----
assert word_break("catsanddog", ["cat", "cats", "and", "sand", "dog"]) == [
    "cat sand dog", "cats and dog"]
assert word_break("pineapple", ["pine", "apple", "pineapple", "pin"]) == [
    "pine apple", "pineapple"]
assert word_break("aaa", ["a", "aa"]) == ["a a a", "a aa", "aa a"]
assert word_break("catsandog", ["cats", "dog", "sand", "and", "cat"]) == []
assert word_break("a", ["b"]) == []
assert word_break("ab", ["a", "b", "ab"]) == ["a b", "ab"]
