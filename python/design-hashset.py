class MyHashSet:  #@1
    SIZE = 4  #@2

    def __init__(self):  #@4
        self.buckets = []  #@3
        for i in range(self.SIZE):  #@5
            self.buckets.append([])  #@5

    def _hash(self, key: int) -> int:  #@7
        return key % self.SIZE  #@8

    def add(self, key: int) -> None:  #@10
        chain = self.buckets[self._hash(key)]  #@11
        if key not in chain:  #@12
            chain.append(key)  #@12

    def remove(self, key: int) -> None:  #@14
        chain = self.buckets[self._hash(key)]  #@15
        if key in chain:  # list.remove raises an error if the key is missing  #@15
            chain.remove(key)  #@15

    def contains(self, key: int) -> bool:  #@17
        return key in self.buckets[self._hash(key)]  #@18

# ---- tests (not shown in the app) ----
def _run(ops):
    table = MyHashSet()
    out = []
    for op in ops:
        name, arg = op.split()
        out.append(getattr(table, name)(int(arg)))
    return out


_ = None  # the app shows "–" for calls that return nothing
T, F = True, False
assert _run(["add 1", "add 5", "add 9", "contains 5", "contains 13", "add 5", "remove 5",
             "contains 5", "contains 9"]) == [_, _, _, T, F, _, _, F, T]
assert _run(["add 1", "add 2", "contains 1", "contains 3", "add 2", "contains 2", "remove 2",
             "contains 2"]) == [_, _, T, F, _, T, _, F]
assert _run(["add 4", "add 7", "add 10", "add 13", "contains 10", "remove 4", "contains 4",
             "contains 8"]) == [_, _, _, _, T, _, F, F]
assert _run(["contains 7", "remove 7", "add 7", "add 3", "remove 7", "remove 7",
             "contains 3"]) == [F, _, _, _, _, _, T]
assert _run(["add 0", "add 0", "remove 0", "contains 0"]) == [_, _, _, F]

import random

random.seed(28)
for _round in range(200):
    mine, ref = MyHashSet(), set()
    for _step in range(40):
        key = random.randint(0, 12)
        choice = random.random()
        if choice < 0.4:
            mine.add(key)
            ref.add(key)
        elif choice < 0.7:
            assert mine.contains(key) == (key in ref)
        else:
            mine.remove(key)
            ref.discard(key)
    for key in range(13):
        assert mine.contains(key) == (key in ref)
