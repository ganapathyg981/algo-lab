import bisect


class MyCalendarThree:  #@1
    def __init__(self):
        self.diff = {}  # time -> change in open events  #@2
        self.times = []  # the keys of diff, always in sorted order  #@2

    def book(self, start: int, end: int) -> int:  #@4
        if start not in self.diff:  #@5
            bisect.insort(self.times, start)  #@5
        self.diff[start] = self.diff.get(start, 0) + 1  #@5
        if end not in self.diff:  #@6
            bisect.insort(self.times, end)  #@6
        self.diff[end] = self.diff.get(end, 0) - 1  #@6
        running, best = 0, 0  #@7
        for t in self.times:  # visit the times in order  #@8
            change = self.diff[t]  #@8
            running += change  #@9
            best = max(best, running)  #@10
        return best  #@12

# ---- tests (not shown in the app) ----
import random


def run(calls):
    cal = MyCalendarThree()
    return [cal.book(a, b) for a, b in calls]


assert run([(1, 5), (7, 10), (3, 8), (4, 6)]) == [1, 1, 2, 3]
assert run([(0, 3), (3, 6), (6, 9)]) == [1, 1, 1]
assert run([(2, 6), (2, 6), (2, 6)]) == [1, 2, 3]
assert run([(4, 8)]) == [1]

# random cross-check against a brute force that counts the events in every unit slot
random.seed(11)
for _ in range(500):
    cal = MyCalendarThree()
    used = [0] * 30
    for _ in range(random.randint(1, 12)):
        a = random.randint(0, 25)
        b = a + random.randint(1, 4)
        for t in range(a, b):
            used[t] += 1
        assert cal.book(a, b) == max(used)
        assert cal.times == sorted(cal.diff)
