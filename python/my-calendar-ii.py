class MyCalendarTwo:  #@1
    def __init__(self):
        self.bookings = []  #@2
        self.overlaps = []  #@3

    def book(self, start: int, end: int) -> bool:  #@5
        for o in self.overlaps:  #@6
            if start < o[1] and o[0] < end:  #@7
                return False  # would be a triple booking  #@8
        for b in self.bookings:  #@11
            if start < b[1] and b[0] < end:  #@12
                overlap_from = max(start, b[0])  #@13
                overlap_to = min(end, b[1])  #@14
                self.overlaps.append([overlap_from, overlap_to])  #@15
        self.bookings.append([start, end])  #@18
        return True  #@19

# ---- tests (not shown in the app) ----
import random


def run(calls):
    cal = MyCalendarTwo()
    return [cal.book(a, b) for a, b in calls]


assert run([(1, 4), (6, 9), (3, 7), (2, 5), (4, 6), (9, 12)]) == [
    True, True, True, False, True, True]
assert run([(2, 6), (2, 6), (2, 6), (6, 9)]) == [True, True, False, True]
assert run([(0, 3), (3, 6), (6, 9)]) == [True, True, True]
assert run([(4, 8)]) == [True]

random.seed(10)
for _ in range(200):
    cal = MyCalendarTwo()
    used = [0] * 30
    for _ in range(10):
        a = random.randint(0, 25)
        b = a + random.randint(1, 4)
        ok = max(used[a:b]) < 2
        if ok:
            for t in range(a, b):
                used[t] += 1
        assert cal.book(a, b) == ok
