parent: list[int] = []  #@1


def find_redundant_connection(edges: list[list[int]]) -> list[int]:  #@3
    global parent
    n = len(edges)  #@4
    parent = list(range(n + 1))  # every node starts as its own root  #@5,6
    for e in edges:  #@7
        root_a = find(e[0])  #@8
        root_b = find(e[1])  #@9
        if root_a == root_b:  #@10
            return e  # already joined  #@10
        parent[root_a] = root_b  # union  #@11
    return []  #@13


def find(x: int) -> int:  #@16
    while parent[x] != x:  #@17
        x = parent[x]  #@17
    return x  #@18

# ---- tests (not shown in the app) ----
assert find_redundant_connection([[1, 2], [3, 4], [2, 3], [4, 5], [1, 4], [5, 6]]) == [1, 4]
assert find_redundant_connection([[1, 2], [1, 3], [2, 3]]) == [2, 3]
assert find_redundant_connection([[1, 2], [2, 3], [3, 4], [4, 5], [3, 5]]) == [3, 5]
assert find_redundant_connection([[1, 2], [2, 3], [1, 3], [3, 4], [1, 5]]) == [1, 3]
assert find_redundant_connection([]) == []
assert find_redundant_connection([[1, 2], [1, 2]]) == [1, 2]
