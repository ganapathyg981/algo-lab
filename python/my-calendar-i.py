class MyCalendar:  #@1
    def __init__(self):
        self.booked = []  #@2

    def book(self, start: int, end: int) -> bool:  #@4
        for b in self.booked:  #@5
            if start < b[1] and b[0] < end:  #@6
                return False  # overlap  #@7
        self.booked.append([start, end])  #@10
        return True  #@11

# ---- tests (not shown in the app) ----
import random


def run(calls):
    cal = MyCalendar()
    return [cal.book(a, b) for a, b in calls]


assert run([(2, 5), (4, 7), (5, 8), (9, 11), (7, 10)]) == [True, False, True, True, False]
assert run([(6, 9), (0, 3), (3, 6), (9, 12)]) == [True, True, True, True]
assert run([(1, 11), (0, 2), (4, 6), (10, 12), (11, 12)]) == [True, False, False, False, True]
assert run([(3, 7)]) == [True]
assert run([(1, 2), (1, 2)]) == [True, False]

random.seed(9)
for _ in range(200):
    cal = MyCalendar()
    used = [0] * 30
    for _ in range(8):
        a = random.randint(0, 25)
        b = a + random.randint(1, 4)
        ok = not any(used[a:b])
        if ok:
            for t in range(a, b):
                used[t] = 1
        assert cal.book(a, b) == ok
