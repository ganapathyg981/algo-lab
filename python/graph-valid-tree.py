from collections import deque


def valid_tree(n: int, edges: list[list[int]]) -> bool:  #@1
    if len(edges) != n - 1:  #@2
        return False  #@2
    adj = [[] for _ in range(n)]  #@3,4
    for e in edges:  #@5
        adj[e[0]].append(e[1])  #@6
        adj[e[1]].append(e[0])  #@7
    seen = [False] * n  #@9
    queue = deque()  #@10
    queue.append(0)  #@11
    seen[0] = True  #@12
    count = 0  #@13
    while queue:  #@14
        node = queue.popleft()  #@15
        count += 1  #@16
        for nxt in adj[node]:  #@17
            if seen[nxt]:  #@18
                continue  #@18
            seen[nxt] = True  #@19
            queue.append(nxt)  #@20
    return count == n  #@23

# ---- tests (not shown in the app) ----
assert valid_tree(6, [[0, 1], [0, 2], [0, 3], [1, 4], [3, 5]]) is True
assert valid_tree(5, [[0, 1], [1, 2], [2, 0], [3, 4]]) is False
assert valid_tree(5, [[0, 1], [1, 2], [2, 3], [1, 3], [1, 4]]) is False
assert valid_tree(1, []) is True
assert valid_tree(2, []) is False
assert valid_tree(2, [[0, 1]]) is True
