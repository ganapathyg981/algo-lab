def find_judge(n: int, trust: list[list[int]]) -> int:  #@1
    in_count = [0] * (n + 1)   # in_count[i]: how many trust i  #@2
    out_count = [0] * (n + 1)  # out_count[i]: how many i trusts  #@3
    for t in trust:            # t = [a, b]: a trusts b  #@4
        out_count[t[0]] += 1  #@5
        in_count[t[1]] += 1  #@6
    for i in range(1, n + 1):  #@8
        if in_count[i] == n - 1 and out_count[i] == 0:  #@9
            return i  #@10
    return -1  #@12

# ---- tests (not shown in the app) ----
assert find_judge(4, [[1, 3], [1, 4], [2, 3], [2, 4], [4, 3]]) == 3
assert find_judge(3, [[1, 3], [2, 3], [3, 1]]) == -1
assert find_judge(4, [[1, 4], [2, 4], [1, 2]]) == -1
assert find_judge(1, []) == 1
assert find_judge(2, [[1, 2]]) == 2
assert find_judge(2, []) == -1
