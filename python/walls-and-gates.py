from collections import deque


def walls_and_gates(rooms: list[list[int]]) -> None:  #@1
    INF = 2**31 - 1  # 2147483647: the input marks an empty room with it  #@2
    DIRS = [(-1, 0), (1, 0), (0, -1), (0, 1)]  #@3
    queue = deque()  #@4
    for r in range(len(rooms)):  #@5
        for c in range(len(rooms[0])):  #@6
            if rooms[r][c] == 0:  #@7
                queue.append((r, c))  #@7
    while queue:  #@10
        cell = queue.popleft()  #@11
        r, c = cell  #@12
        for d in DIRS:  #@13
            nr, nc = r + d[0], c + d[1]  #@14
            if nr < 0 or nr >= len(rooms):  #@15
                continue  #@15
            if nc < 0 or nc >= len(rooms[0]):  #@16
                continue  #@16
            if rooms[nr][nc] != INF:  #@17
                continue  #@17
            rooms[nr][nc] = rooms[r][c] + 1  #@18
            queue.append((nr, nc))  #@19

# ---- tests (not shown in the app) ----
_I = 2147483647


def _run(rooms):
    assert walls_and_gates(rooms) is None
    return rooms


assert _run([[_I, -1, 0, _I], [_I, _I, _I, -1], [_I, -1, _I, -1], [0, -1, _I, _I]]) == [
    [3, -1, 0, 1], [2, 2, 1, -1], [1, -1, 2, -1], [0, -1, 3, 4]]
assert _run([[0, _I, _I, _I], [-1, -1, -1, _I], [_I, _I, _I, _I]]) == [
    [0, 1, 2, 3], [-1, -1, -1, 4], [8, 7, 6, 5]]
assert _run([[0, _I, -1, _I], [_I, _I, -1, -1], [_I, _I, _I, 0]]) == [
    [0, 1, -1, _I], [1, 2, -1, -1], [2, 2, 1, 0]]
assert _run([[_I, -1], [_I, _I]]) == [[_I, -1], [_I, _I]]
assert _run([[0]]) == [[0]]
assert _run([[_I, 0, _I]]) == [[1, 0, 1]]
