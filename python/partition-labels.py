def partition_labels(s: str) -> list[int]:  #@1
    last = [0] * 26  #@2
    for i in range(len(s)):  #@3
        last[ord(s[i]) - ord("a")] = i  #@4
    sizes = []  #@6
    start = 0  #@7
    end = 0  #@7
    for i in range(len(s)):  #@8
        end = max(end, last[ord(s[i]) - ord("a")])  #@9
        if i == end:  #@10
            sizes.append(end - start + 1)  #@11
            start = i + 1  #@12
    return sizes  #@15

# ---- tests (not shown in the app) ----
assert partition_labels("ababcbacadefde") == [9, 5]
assert partition_labels("eccbbbbdec") == [10]
assert partition_labels("abc") == [1, 1, 1]
assert partition_labels("aabbcdc") == [2, 2, 3]
assert partition_labels("") == []
assert partition_labels("z") == [1]
