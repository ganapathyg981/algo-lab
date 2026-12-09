class MyHashMap:  #@1
    SIZE = 4  #@2

    def __init__(self):  #@4
        self.buckets = []  #@3
        for i in range(self.SIZE):  #@5
            self.buckets.append([])  # each bucket holds [key, value] pairs  #@5

    def _find(self, key: int) -> list[int] | None:  #@7
        for pair in self.buckets[key % self.SIZE]:  #@8
            if pair[0] == key:  #@9
                return pair  #@9
        return None  #@10

    def put(self, key: int, value: int) -> None:  #@12
        pair = self._find(key)  #@13
        if pair is not None:  #@14
            pair[1] = value  #@14
        else:  #@15
            self.buckets[key % self.SIZE].append([key, value])  #@15

    def get(self, key: int) -> int:  #@17
        pair = self._find(key)  #@18
        return -1 if pair is None else pair[1]  #@19

    def remove(self, key: int) -> None:  #@21
        pair = self._find(key)  #@22
        if pair is not None:  #@23
            self.buckets[key % self.SIZE].remove(pair)  #@23

# ---- tests (not shown in the app) ----
def _run(ops):
    table = MyHashMap()
    out = []
    for op in ops:
        name, *args = op.split()
        out.append(getattr(table, name)(*map(int, args)))
    return out


_ = None  # the app shows "–" for calls that return nothing
assert _run(["put 1 10", "put 5 50", "put 9 90", "get 5", "put 5 55", "get 5", "get 13",
             "remove 1", "get 1", "get 9"]) == [_, _, _, 50, _, 55, -1, _, -1, 90]
assert _run(["put 1 1", "put 2 2", "get 1", "get 3", "put 2 1", "get 2", "remove 2",
             "get 2"]) == [_, _, 1, -1, _, 1, _, -1]
assert _run(["put 4 7", "put 7 3", "put 10 6", "put 13 2", "get 10", "remove 4", "get 4",
             "get 8"]) == [_, _, _, _, 6, _, -1, -1]
assert _run(["get 6", "remove 6", "put 6 60", "put 2 20", "remove 6", "remove 6",
             "get 2"]) == [-1, _, _, _, _, _, 20]
assert _run(["put 0 0", "get 0", "put 4 0", "remove 0", "get 4", "get 0"]) == [
    _, 0, _, _, 0, -1]

import random

random.seed(27)
for _round in range(200):
    mine, ref = MyHashMap(), {}
    for _step in range(40):
        key = random.randint(0, 12)
        choice = random.random()
        if choice < 0.4:
            val = random.randint(0, 99)
            mine.put(key, val)
            ref[key] = val
        elif choice < 0.7:
            assert mine.get(key) == ref.get(key, -1)
        else:
            mine.remove(key)
            ref.pop(key, None)
    for key in range(13):
        assert mine.get(key) == ref.get(key, -1)
