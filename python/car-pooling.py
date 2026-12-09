def car_pooling(trips: list[list[int]], capacity: int) -> bool:  #@1
    change = [0] * 1001  #@2
    for t in trips:  # t = [people, from, to]  #@3
        change[t[1]] += t[0]  #@4
        change[t[2]] -= t[0]  #@5
    load = 0  #@7
    for stop in range(1001):  #@8
        load += change[stop]  #@9
        if load > capacity:  #@10
            return False  #@10
    return True  #@12

# ---- tests (not shown in the app) ----
import random

assert car_pooling([[2, 1, 5], [3, 3, 7]], 4) is False
assert car_pooling([[2, 1, 5], [3, 3, 7]], 5) is True
assert car_pooling([[3, 2, 7], [3, 7, 9], [8, 3, 9]], 11) is True
assert car_pooling([[4, 0, 3]], 4) is True
assert car_pooling([], 0) is True


def brute(trips, capacity):
    for stop in range(21):
        if sum(p for p, a, b in trips if a <= stop < b) > capacity:
            return False
    return True


random.seed(1)
for _ in range(300):
    trips = []
    for _ in range(random.randint(0, 5)):
        a = random.randint(0, 18)
        trips.append([random.randint(1, 5), a, random.randint(a + 1, 20)])
    cap = random.randint(1, 12)
    assert car_pooling(trips, cap) == brute(trips, cap)
