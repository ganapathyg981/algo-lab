from collections import deque


def find_order(n: int, prerequisites: list[list[int]]) -> list[int]:  #@1
    adj = [[] for _ in range(n)]  #@2,3
    indegree = [0] * n  #@4
    for p in prerequisites:  #@5
        adj[p[1]].append(p[0])  # arrow p[1] -> p[0]  #@6
        indegree[p[0]] += 1  #@7
    queue = deque()  #@9
    for i in range(n):  #@10
        if indegree[i] == 0:  #@11
            queue.append(i)  #@11
    order = [0] * n  #@12
    taken = 0  #@13
    while queue:  #@14
        course = queue.popleft()  #@15
        order[taken] = course  #@16
        taken += 1  #@17
        for nxt in adj[course]:  #@18
            indegree[nxt] -= 1  #@19
            if indegree[nxt] == 0:  #@20
                queue.append(nxt)  #@20
    if taken < n:  #@23
        return []  # cycle: no order  #@23
    return order  #@24

# ---- tests (not shown in the app) ----
assert find_order(5, [[1, 0], [2, 0], [3, 1], [3, 2], [4, 3]]) == [0, 1, 2, 3, 4]
assert find_order(7, [[2, 0], [2, 1], [3, 2], [5, 4], [6, 5], [6, 3], [3, 0]]) == [
    0, 1, 4, 2, 5, 3, 6]
assert find_order(5, [[1, 0], [2, 1], [3, 2], [1, 3], [4, 3]]) == []
assert find_order(3, []) == [0, 1, 2]
assert find_order(1, []) == [0]
assert find_order(2, [[0, 1]]) == [1, 0]
