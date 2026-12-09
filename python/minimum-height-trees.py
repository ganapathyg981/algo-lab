from collections import deque


def find_min_height_trees(n: int, edges: list[list[int]]) -> list[int]:  #@1
    if n == 1:  #@2
        return [0]  #@2
    adj = [[] for _ in range(n)]  #@3,4
    degree = [0] * n  #@5
    for e in edges:  #@6
        adj[e[0]].append(e[1])  #@7
        adj[e[1]].append(e[0])  #@8
        degree[e[0]] += 1  #@9
        degree[e[1]] += 1  #@10
    leaves = deque()  #@12
    for i in range(n):  #@13
        if degree[i] == 1:  #@14
            leaves.append(i)  #@14
    remaining = n  #@15
    while remaining > 2:  #@16
        size = len(leaves)  #@17
        remaining -= size  #@18
        for k in range(size):  #@19
            leaf = leaves.popleft()  #@20
            for nb in adj[leaf]:  #@21
                degree[nb] -= 1  #@22
                if degree[nb] == 1:  #@23
                    leaves.append(nb)  #@23
    return list(leaves)  #@27

# ---- tests (not shown in the app) ----
assert find_min_height_trees(6, [[3, 0], [3, 1], [3, 2], [3, 4], [5, 4]]) == [3, 4]
assert find_min_height_trees(7, [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6]]) == [2]
assert find_min_height_trees(4, [[1, 0], [1, 2], [1, 3]]) == [1]
assert find_min_height_trees(2, [[0, 1]]) == [0, 1]
assert find_min_height_trees(1, []) == [0]
assert find_min_height_trees(3, [[0, 1], [1, 2]]) == [1]
