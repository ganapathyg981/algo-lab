import heapq


def most_booked(n: int, meetings: list[list[int]]) -> int:  #@1
    meetings.sort(key=lambda a: a[0])  #@2
    free = []  # min-heap of free room numbers  #@3
    for r in range(n):  #@4
        heapq.heappush(free, r)  #@4
    # busy rooms as (end, room): earliest end first
    busy = []  #@6,7
    count = [0] * n  #@8
    for m in meetings:  #@9
        start, end = m[0], m[1]  #@10
        while busy and busy[0][0] <= start:  #@11
            heapq.heappush(free, heapq.heappop(busy)[1])  # free again  #@12
        if not free:  #@13
            first = heapq.heappop(busy)  # wait for it  #@14
            end = first[0] + (end - start)  #@15
            heapq.heappush(free, first[1])  #@16
        room = heapq.heappop(free)  # lowest number  #@18
        heapq.heappush(busy, (end, room))  #@19
        count[room] += 1  #@20
    best = 0  #@22
    for r in range(1, n):  #@23
        if count[r] > count[best]:  #@24
            best = r  #@24
    return best  #@25

# ---- tests (not shown in the app) ----
import random

assert most_booked(2, [[0, 10], [1, 5], [2, 7], [3, 4]]) == 0
assert most_booked(3, [[1, 11], [2, 6], [3, 5], [4, 7], [6, 8]]) == 1
assert most_booked(2, [[6, 8], [0, 2], [3, 5]]) == 0
assert most_booked(1, [[0, 3], [1, 4], [2, 6]]) == 0
assert most_booked(3, [[1, 20], [2, 10], [3, 5], [4, 9], [6, 8]]) == 1


def brute(n, meetings):
    free_at = [0] * n
    count = [0] * n
    for start, end in sorted(meetings):
        room = -1
        for r in range(n):
            if free_at[r] <= start:
                room = r
                break
        if room == -1:
            room = min(range(n), key=lambda r: (free_at[r], r))
            end = free_at[room] + (end - start)
        free_at[room] = end
        count[room] += 1
    return max(range(n), key=lambda r: (count[r], -r))


random.seed(6)
for _ in range(300):
    n = random.randint(1, 4)
    starts = random.sample(range(30), random.randint(1, 8))  # unique starts
    meetings = [[a, a + random.randint(1, 10)] for a in starts]
    assert most_booked(n, [x[:] for x in meetings]) == brute(n, meetings)
