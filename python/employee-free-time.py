def employee_free_time(schedule: list[list["Interval"]]) -> list["Interval"]:  #@1
    all_shifts = []  #@2
    for person in schedule:  #@3
        all_shifts.extend(person)  #@4
    all_shifts.sort(key=lambda a: a.start)  #@6
    free = []  #@7
    busy_until = all_shifts[0].end  #@8
    for i in range(1, len(all_shifts)):  #@9
        cur = all_shifts[i]  #@10
        if cur.start > busy_until:  #@11
            free.append(Interval(busy_until, cur.start))  #@12
        busy_until = max(busy_until, cur.end)  #@14
    return free  #@16

# ---- tests (not shown in the app) ----
import random


class Interval:
    def __init__(self, start, end):
        self.start = start
        self.end = end


def run(schedule):
    people = [[Interval(a, b) for a, b in person] for person in schedule]
    return [[x.start, x.end] for x in employee_free_time(people)]


assert run([[(1, 3), (6, 7)], [(2, 4)], [(2, 5), (9, 12)]]) == [[5, 6], [7, 9]]
assert run([[(0, 10)], [(2, 3), (5, 6)], [(11, 12)]]) == [[10, 11]]
assert run([[(1, 4)], [(4, 6)], [(6, 9)]]) == []
assert run([[(0, 2), (5, 6), (9, 11)]]) == [[2, 5], [6, 9]]
assert run([[(3, 4)]]) == []


def brute(schedule):
    shifts = [s for person in schedule for s in person]
    lo = min(a for a, b in shifts)
    hi = max(b for a, b in shifts)
    out = []
    for t in range(lo, hi):  # unit slot [t, t+1)
        if not any(a <= t < b for a, b in shifts):
            if out and out[-1][1] == t:
                out[-1][1] = t + 1
            else:
                out.append([t, t + 1])
    return out


random.seed(2)
for _ in range(300):
    schedule = []
    for _ in range(random.randint(1, 4)):
        person = []
        for _ in range(random.randint(1, 3)):
            a = random.randint(0, 18)
            person.append((a, random.randint(a + 1, 20)))
        schedule.append(person)
    assert run(schedule) == brute(schedule)
