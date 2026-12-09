import heapq


def get_order(tasks: list[list[int]]) -> list[int]:  #@1
    n = len(tasks)  #@2
    ids = [0] * n  #@3
    for i in range(n):  #@4
        ids[i] = i  #@4
    ids.sort(key=lambda a: tasks[a][0])  # by arrival time  #@5
    # min-heap of (duration, index): shortest task first, then smaller index
    heap = []  #@7,8,9
    order = [0] * n  #@10
    time = 0  #@11
    nxt = 0  #@11
    done = 0  #@11
    while done < n:  #@12
        while nxt < n and tasks[ids[nxt]][0] <= time:  #@13
            heapq.heappush(heap, (tasks[ids[nxt]][1], ids[nxt]))  # it has arrived  #@14
            nxt += 1  #@14
        if not heap:  #@15
            time = tasks[ids[nxt]][0]  # idle: jump  #@16
            continue  #@17
        _, t = heapq.heappop(heap)  # shortest available  #@19
        order[done] = t  #@20
        done += 1  #@20
        time += tasks[t][1]  # run it to the end  #@21
    return order  #@23

# ---- tests (not shown in the app) ----
def _pairs(flat):
    return [[flat[i], flat[i + 1]] for i in range(0, len(flat), 2)]


assert get_order(_pairs([1, 2, 2, 4, 3, 2, 4, 1])) == [0, 2, 3, 1]
assert get_order(_pairs([7, 10, 7, 12, 7, 5, 7, 4, 7, 2])) == [4, 3, 2, 0, 1]
assert get_order(_pairs([5, 2, 1, 4, 20, 1, 2, 3, 3, 3])) == [1, 0, 3, 4, 2]
assert get_order(_pairs([3, 4])) == [0]
assert get_order([]) == []

import random


def _brute(tasks):
    left = set(range(len(tasks)))
    time, out = 0, []
    while left:
        avail = [i for i in left if tasks[i][0] <= time]
        if not avail:
            time = min(tasks[i][0] for i in left)
            continue
        t = min(avail, key=lambda i: (tasks[i][1], i))
        out.append(t)
        left.remove(t)
        time += tasks[t][1]
    return out


random.seed(22)
for _ in range(300):
    ts = [[random.randint(1, 12), random.randint(1, 5)] for _ in range(random.randint(1, 8))]
    assert get_order(ts) == _brute(ts)
