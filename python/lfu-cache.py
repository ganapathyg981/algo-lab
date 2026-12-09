class LFUCache:  #@1
    def __init__(self, capacity: int):  #@6
        self.cap = capacity  #@2,6
        self.min_freq = 0  #@2
        self.vals = {}  # key -> value  #@3
        self.freq = {}  # key -> times used  #@4
        self.buckets = {}  # freq -> its keys, oldest first (a dict keeps order)  #@5

    def get(self, key: int) -> int:  #@7
        if key not in self.vals:  #@8
            return -1  #@8
        self.touch(key)  #@9
        return self.vals[key]  #@10

    def put(self, key: int, value: int) -> None:  #@12
        if key in self.vals:  #@13
            self.vals[key] = value  #@14
            self.touch(key)  #@15
            return  #@16
        if len(self.vals) == self.cap:  #@18
            old = next(iter(self.buckets[self.min_freq]))  #@19
            del self.buckets[self.min_freq][old]  #@20
            del self.vals[old]  #@21
            del self.freq[old]  #@22
        self.vals[key] = value  #@24
        self.freq[key] = 1  #@25
        self.buckets.setdefault(1, {})[key] = True  #@26
        self.min_freq = 1  #@27

    def touch(self, key: int) -> None:  #@29
        f = self.freq[key]  #@30
        self.freq[key] = f + 1  #@31
        del self.buckets[f][key]  #@32
        if not self.buckets[f] and f == self.min_freq:  #@33
            self.min_freq += 1  #@33
        self.buckets.setdefault(f + 1, {})[key] = True  #@34

# ---- tests (not shown in the app) ----
import random


def run(capacity, ops):
    cache = LFUCache(capacity)
    out = []
    for op in ops:
        if op[0] == "put":
            cache.put(op[1], op[2])
        else:
            out.append(cache.get(op[1]))
    return out


assert run(2, [["put", 1, 1], ["put", 2, 2], ["get", 1], ["put", 3, 3], ["get", 2], ["get", 3],
               ["put", 4, 4], ["get", 1], ["get", 3], ["get", 4]]) == [1, -1, 3, -1, 3, 4]
assert run(2, [["put", 1, 1], ["put", 2, 2], ["put", 3, 3], ["get", 1], ["get", 2],
               ["get", 3]]) == [-1, 2, 3]
assert run(2, [["put", 1, 1], ["put", 2, 2], ["put", 1, 5], ["put", 3, 3], ["get", 1],
               ["get", 2]]) == [5, -1]
assert run(1, [["put", 1, 1], ["get", 1], ["get", 1], ["put", 2, 2], ["get", 1],
               ["get", 2]]) == [1, 1, -1, 2]
assert run(3, [["get", 7]]) == [-1]


class BruteLFU:
    def __init__(self, cap):
        self.cap, self.clock, self.items = cap, 0, {}  # key -> [value, freq, last_used]

    def get(self, key):
        if key not in self.items:
            return -1
        self.clock += 1
        self.items[key][1] += 1
        self.items[key][2] = self.clock
        return self.items[key][0]

    def put(self, key, value):
        self.clock += 1
        if key in self.items:
            item = self.items[key]
            item[0], item[1], item[2] = value, item[1] + 1, self.clock
            return
        if len(self.items) == self.cap:
            old = min(self.items, key=lambda k: (self.items[k][1], self.items[k][2]))
            del self.items[old]
        self.items[key] = [value, 1, self.clock]


random.seed(15)
for _ in range(200):
    cap = random.randint(1, 3)
    a, b = LFUCache(cap), BruteLFU(cap)
    for _ in range(30):
        k = random.randint(1, 5)
        if random.random() < 0.5:
            v = random.randint(0, 99)
            a.put(k, v)
            b.put(k, v)
        else:
            assert a.get(k) == b.get(k)
