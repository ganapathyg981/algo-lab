def min_meeting_rooms(intervals: list[list[int]]) -> int:  #@1
    n = len(intervals)  #@2
    starts, ends = [0] * n, [0] * n  #@3
    for i in range(n):  #@4
        starts[i] = intervals[i][0]  #@5
        ends[i] = intervals[i][1]  #@6
    starts.sort()  #@8
    ends.sort()  #@9
    rooms, best, s, e = 0, 0, 0, 0  #@10
    while s < n:  #@11
        if starts[s] < ends[e]:  #@12
            rooms += 1  # a meeting starts  #@13
            s += 1  #@14
        else:  #@15
            rooms -= 1  # a meeting ends  #@16
            e += 1  #@17
        best = max(best, rooms)  #@19
    return best  #@21

# ---- tests (not shown in the app) ----
import random

assert min_meeting_rooms([[0, 4], [1, 5], [2, 6], [5, 8], [6, 9]]) == 3
assert min_meeting_rooms([[0, 12], [2, 4], [6, 8]]) == 2
assert min_meeting_rooms([[6, 9], [0, 3], [3, 6]]) == 1
assert min_meeting_rooms([[2, 5]]) == 1
assert min_meeting_rooms([]) == 0


def brute(intervals):
    return max((sum(1 for a, b in intervals if a <= t < b) for t in range(30)), default=0)


random.seed(5)
for _ in range(300):
    intervals = []
    for _ in range(random.randint(0, 7)):
        a = random.randint(0, 20)
        intervals.append([a, a + random.randint(1, 6)])
    assert min_meeting_rooms(intervals) == brute(intervals)
