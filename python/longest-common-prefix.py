def longest_common_prefix(strs: list[str]) -> str:  #@1
    for i in range(len(strs[0])):  #@2
        c = strs[0][i]  #@3
        for j in range(1, len(strs)):  #@4
            if i == len(strs[j]) or strs[j][i] != c:  #@5
                return strs[0][:i]  #@6
    return strs[0]  #@10

# ---- tests (not shown in the app) ----
assert longest_common_prefix(["flower", "flow", "flight"]) == "fl"
assert longest_common_prefix(["interval", "inter", "internet"]) == "inter"
assert longest_common_prefix(["dog", "racecar", "car"]) == ""
assert longest_common_prefix(["alone"]) == "alone"
assert longest_common_prefix(["", "abc"]) == ""
assert longest_common_prefix(["abc", "abc"]) == "abc"
