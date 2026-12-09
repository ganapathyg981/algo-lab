def check_if_prerequisite(n: int, prerequisites: list[list[int]],  #@1
                          queries: list[list[int]]) -> list[bool]:  #@2
    reach = [[False] * n for _ in range(n)]  #@3
    for p in prerequisites:  #@4
        reach[p[0]][p[1]] = True  #@4
    for k in range(n):  #@5
        for i in range(n):  #@6
            for j in range(n):  #@7
                if reach[i][k] and reach[k][j]:  #@8
                    reach[i][j] = True  #@9
    ans = []  #@10
    for q in queries:  #@11
        ans.append(reach[q[0]][q[1]])  #@11
    return ans  #@12

# ---- tests (not shown in the app) ----
assert check_if_prerequisite(5, [[3, 1], [1, 0], [0, 2], [4, 2]],
                             [[3, 2], [2, 3], [1, 4], [4, 2]]) == [True, False, False, True]
assert check_if_prerequisite(3, [[1, 2], [1, 0], [2, 0]],
                             [[1, 0], [1, 2], [0, 1]]) == [True, True, False]
assert check_if_prerequisite(6, [[0, 1], [0, 2], [1, 3], [2, 3], [3, 4], [5, 4]],
                             [[0, 4], [5, 3], [2, 1], [1, 4]]) == [True, False, False, True]
assert check_if_prerequisite(2, [], [[1, 0], [0, 1]]) == [False, False]
assert check_if_prerequisite(1, [], []) == []

import random
for _ in range(100):
    n = random.randint(1, 7)
    pre = [[a, b] for a in range(n) for b in range(a + 1, n) if random.random() < 0.3]
    adj = {v: [b for a, b in pre if a == v] for v in range(n)}

    def _reach(a, b):
        stack, seen = list(adj[a]), set()
        while stack:
            v = stack.pop()
            if v == b:
                return True
            if v not in seen:
                seen.add(v)
                stack.extend(adj[v])
        return False

    qs = [[a, b] for a in range(n) for b in range(n) if a != b]
    assert check_if_prerequisite(n, pre, qs) == [_reach(a, b) for a, b in qs]
