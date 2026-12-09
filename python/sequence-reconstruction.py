from collections import deque


def sequence_reconstruction(nums: list[int], sequences: list[list[int]]) -> bool:  #@1
    n = len(nums)  #@2
    adj = [[] for _ in range(n + 1)]  #@3,4
    indegree = [0] * (n + 1)  #@5
    for seq in sequences:  #@6
        for k in range(len(seq) - 1):  #@7
            adj[seq[k]].append(seq[k + 1])  # earlier -> later  #@8
            indegree[seq[k + 1]] += 1  #@9
    queue = deque()  #@12
    for i in range(1, n + 1):  #@13
        if indegree[i] == 0:  #@14
            queue.append(i)  #@14
    index = 0  #@15
    while queue:  #@16
        if len(queue) > 1:  #@17
            return False  # a choice: not unique  #@17
        num = queue.popleft()  #@18
        if num != nums[index]:  #@19
            return False  #@19
        index += 1  #@20
        for nxt in adj[num]:  #@21
            indegree[nxt] -= 1  #@22
            if indegree[nxt] == 0:  #@23
                queue.append(nxt)  #@23
    return index == n  #@26

# ---- tests (not shown in the app) ----
assert sequence_reconstruction([4, 1, 5, 2, 6, 3], [[4, 1, 5, 2], [1, 2, 6], [5, 6, 3]]) is True
assert sequence_reconstruction([1, 2, 3, 4], [[1, 2], [1, 3], [2, 4], [3, 4]]) is False
assert sequence_reconstruction([1, 2, 3], [[1, 2], [1, 3], [2, 3]]) is True
assert sequence_reconstruction([1, 2, 3], [[1, 2]]) is False
assert sequence_reconstruction([1], [[1]]) is True
assert sequence_reconstruction([2, 1], [[1, 2]]) is False
