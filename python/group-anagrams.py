def group_anagrams(strs: list[str]) -> list[list[str]]:  #@1
    groups = {}  #@2
    for s in strs:  #@3
        letters = sorted(s)  #@4,5
        key = "".join(letters)  #@6
        if key not in groups:  #@7
            groups[key] = []  #@8
        groups[key].append(s)  #@10
    return list(groups.values())  #@12

# ---- tests (not shown in the app) ----
assert group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]) == [
    ["eat", "tea", "ate"], ["tan", "nat"], ["bat"]]
assert group_anagrams(["stop", "pots", "tops", "spot"]) == [["stop", "pots", "tops", "spot"]]
assert group_anagrams(["dog", "cat", "bird"]) == [["dog"], ["cat"], ["bird"]]
assert group_anagrams(["a"]) == [["a"]]
assert group_anagrams([]) == []
assert group_anagrams(["", ""]) == [["", ""]]
