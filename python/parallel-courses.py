from collections import deque


def minimum_semesters(n: int, relations: list[list[int]]) -> int:  #@1
    adj = [[] for _ in range(n + 1)]  #@2,3
    indegree = [0] * (n + 1)  #@4
    for rel in relations:  #@5
        adj[rel[0]].append(rel[1])  # arrow rel[0] -> rel[1]  #@6
        indegree[rel[1]] += 1  #@7
    queue = deque()  #@9
    for i in range(1, n + 1):  #@10
        if indegree[i] == 0:  #@11
            queue.append(i)  #@11
    semesters, taken = 0, 0  #@12
    while queue:  #@13
        semesters += 1  #@14
        size = len(queue)  # courses free right now  #@15
        for k in range(size):  #@16
            course = queue.popleft()  #@17
            taken += 1  #@18
            for nxt in adj[course]:  #@19
                indegree[nxt] -= 1  #@20
                if indegree[nxt] == 0:  #@21
                    queue.append(nxt)  #@21
    return semesters if taken == n else -1  #@25

# ---- tests (not shown in the app) ----
assert minimum_semesters(6, [[1, 3], [2, 3], [2, 4], [3, 5], [4, 5], [1, 6]]) == 3
assert minimum_semesters(3, [[1, 3], [2, 3]]) == 2
assert minimum_semesters(4, [[1, 2], [2, 3], [3, 4], [4, 2]]) == -1
assert minimum_semesters(3, []) == 1
assert minimum_semesters(1, []) == 1
assert minimum_semesters(3, [[1, 2], [2, 3]]) == 3
