from collections import deque


def is_bipartite(graph: list[list[int]]) -> bool:  #@1
    n = len(graph)  #@2
    color = [0] * n  # 0 = none, 1 = A, -1 = B  #@3
    for start in range(n):  #@4
        if color[start] != 0:  #@5
            continue  #@5
        queue = deque()  #@6
        queue.append(start)  #@7
        color[start] = 1  #@8
        while queue:  #@9
            node = queue.popleft()  #@10
            for nxt in graph[node]:  #@11
                if color[nxt] == color[node]:  #@12
                    return False  #@12
                if color[nxt] == 0:  #@13
                    color[nxt] = -color[node]  #@14
                    queue.append(nxt)  #@15
    return True  #@20

# ---- tests (not shown in the app) ----
assert is_bipartite([[1, 3], [0, 2], [1, 3, 4], [0, 2], [2]]) is True
assert is_bipartite([[1, 2, 3], [0, 2], [0, 1, 3], [0, 2]]) is False
assert is_bipartite([[1], [0, 2], [1], [4], [3], []]) is True
assert is_bipartite([[1, 4], [0, 2], [1, 3], [2, 4], [3, 0]]) is False
assert is_bipartite([]) is True
assert is_bipartite([[]]) is True
