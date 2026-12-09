from collections import deque


def can_finish(n: int, prerequisites: list[list[int]]) -> bool:  #@1
    adj = [[] for _ in range(n)]  #@2,3
    indegree = [0] * n  #@4
    for p in prerequisites:  #@5
        adj[p[1]].append(p[0])  # arrow p[1] -> p[0]  #@6
        indegree[p[0]] += 1  #@7
    queue = deque()  #@9
    for i in range(n):  #@10
        if indegree[i] == 0:  #@11
            queue.append(i)  #@11
    taken = 0  #@12
    while queue:  #@13
        course = queue.popleft()  #@14
        taken += 1  #@15
        for nxt in adj[course]:  #@16
            indegree[nxt] -= 1  #@17
            if indegree[nxt] == 0:  #@18
                queue.append(nxt)  #@18
    return taken == n  #@21

# ---- tests (not shown in the app) ----
assert can_finish(5, [[1, 0], [2, 0], [3, 1], [3, 2], [4, 3]]) is True
assert can_finish(5, [[1, 0], [2, 1], [3, 2], [1, 3], [4, 3]]) is False
assert can_finish(7, [[2, 0], [2, 1], [3, 2], [5, 4], [6, 5], [6, 3], [3, 0]]) is True
assert can_finish(3, []) is True
assert can_finish(2, [[0, 1], [1, 0]]) is False
assert can_finish(1, [[0, 0]]) is False
