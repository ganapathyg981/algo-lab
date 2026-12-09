def merge_alternately(word1: str, word2: str) -> str:  #@1
    res = []  #@2
    i, j = 0, 0  #@3
    while i < len(word1) and j < len(word2):  #@4
        res.append(word1[i])  #@5
        i += 1  #@5
        res.append(word2[j])  #@6
        j += 1  #@6
    res.append(word1[i:])  #@8
    res.append(word2[j:])  #@9
    return "".join(res)  #@10

# ---- tests (not shown in the app) ----
assert merge_alternately("abc", "pqrst") == "apbqcrst"
assert merge_alternately("abc", "pqr") == "apbqcr"
assert merge_alternately("abcdef", "pq") == "apbqcdef"
assert merge_alternately("a", "z") == "az"
assert merge_alternately("", "xyz") == "xyz"
assert merge_alternately("", "") == ""
