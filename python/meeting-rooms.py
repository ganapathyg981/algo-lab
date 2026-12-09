def can_attend_meetings(intervals: list[list[int]]) -> bool:  #@1
    intervals.sort(key=lambda a: a[0])  #@2
    for i in range(1, len(intervals)):  #@3
        prev = intervals[i - 1]  #@4
        cur = intervals[i]  #@5
        if cur[0] < prev[1]:  #@6
            return False  # clash  #@6
    return True  #@8

# ---- tests (not shown in the app) ----
import random

assert can_attend_meetings([[1, 3], [6, 8], [4, 7], [9, 11]]) is False
assert can_attend_meetings([[7, 10], [2, 4], [4, 6]]) is True
assert can_attend_meetings([[0, 9], [2, 4], [6, 8]]) is False
assert can_attend_meetings([[2, 5]]) is True
assert can_attend_meetings([]) is True


def brute(intervals):
    for i in range(len(intervals)):
        for j in range(i + 1, len(intervals)):
            a, b = intervals[i], intervals[j]
            if a[0] < b[1] and b[0] < a[1]:
                return False
    return True


random.seed(4)
for _ in range(300):
    intervals = []
    for _ in range(random.randint(0, 5)):
        a = random.randint(0, 20)
        intervals.append([a, a + random.randint(1, 5)])
    assert can_attend_meetings([x[:] for x in intervals]) == brute(intervals)
