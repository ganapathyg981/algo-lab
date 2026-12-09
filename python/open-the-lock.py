from collections import deque


def open_lock(deadends: list[str], target: str) -> int:  #@1
    seen = set(deadends)  #@2
    if "0000" in seen:  #@3
        return -1  #@3
    q = deque()  #@4
    q.append("0000")  #@5
    seen.add("0000")  #@6
    turns = 0  #@7
    while q:  #@8
        for _ in range(len(q)):  #@9
            cur = q.popleft()  #@10
            if cur == target:  #@11
                return turns  #@11
            for i in range(4):  # each wheel  #@12
                for d in (-1, 1):  #@13
                    a = list(cur)  #@14
                    x = (int(a[i]) + d + 10) % 10  #@15
                    a[i] = str(x)  #@16
                    nxt = "".join(a)  #@17
                    if nxt not in seen:  #@18
                        seen.add(nxt)  #@18
                        q.append(nxt)  #@18
        turns += 1  #@22
    return -1  #@24

# ---- tests (not shown in the app) ----
assert open_lock(["0201", "0101", "0102", "1212", "2002"], "0202") == 6
assert open_lock(["8888"], "0009") == 1
assert open_lock(["8887", "8889", "8878", "8898", "8788", "8988", "7888", "9888"], "8888") == -1
assert open_lock(["0000"], "8888") == -1
assert open_lock([], "0000") == 0
assert open_lock([], "5555") == 20
assert open_lock(["0200", "1100"], "1200") == 5
# the app's presets
assert open_lock(["9000", "1000", "0900"], "1100") == 2
assert open_lock([], "9000") == 1
assert open_lock(["9000", "1000", "0900", "0100", "0090", "0010", "0009", "0001"], "8888") == -1
