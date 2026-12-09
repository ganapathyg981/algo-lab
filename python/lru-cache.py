class Node:  #@2
    def __init__(self, key: int, val: int):  #@2
        self.key = key  #@2
        self.val = val  #@2
        self.prev = None  #@2
        self.next = None  #@2


class LRUCache:  #@1
    def __init__(self, capacity: int):  #@6
        self.map = {}  # key -> Node  #@3
        self.head = Node(0, 0)  # dummy: newest side  #@4
        self.tail = Node(0, 0)  # dummy: oldest side  #@4
        self.cap = capacity  #@5,7
        self.head.next = self.tail  #@7
        self.tail.prev = self.head  #@7

    def get(self, key: int) -> int:  #@9
        n = self.map.get(key)  #@10
        if n is None:  #@11
            return -1  #@11
        self.remove(n)  #@12
        self.add_first(n)  #@13
        return n.val  #@14

    def put(self, key: int, value: int) -> None:  #@16
        n = self.map.get(key)  #@17
        if n is not None:  #@18
            n.val = value  #@19
            self.remove(n)  #@20
        else:  #@21
            if len(self.map) == self.cap:  #@22
                old = self.tail.prev  #@23
                self.remove(old)  #@24
                del self.map[old.key]  #@25
            n = Node(key, value)  #@27
            self.map[key] = n  #@28
        self.add_first(n)  #@30

    def remove(self, n: Node) -> None:  #@32
        n.prev.next = n.next  #@33
        n.next.prev = n.prev  #@34

    def add_first(self, n: Node) -> None:  #@36
        n.next = self.head.next  #@37
        n.prev = self.head  #@37
        self.head.next.prev = n  #@38
        self.head.next = n  #@38

# ---- tests (not shown in the app) ----
import random
from collections import OrderedDict


def run(capacity, ops):
    cache = LRUCache(capacity)
    out = []
    for op in ops:
        if op[0] == "put":
            cache.put(op[1], op[2])
        else:
            out.append(cache.get(op[1]))
    return out


assert run(2, [["put", 1, 1], ["put", 2, 2], ["get", 1], ["put", 3, 3], ["get", 2],
               ["put", 4, 4], ["get", 1], ["get", 3], ["get", 4]]) == [1, -1, -1, 3, 4]
assert run(2, [["put", 1, 1], ["put", 2, 2], ["put", 1, 10], ["put", 3, 3], ["get", 1],
               ["get", 2]]) == [10, -1]
assert run(1, [["put", 1, 1], ["get", 1], ["put", 2, 2], ["get", 1], ["get", 2]]) == [1, -1, 2]
assert run(3, [["put", 1, 5], ["put", 2, 6], ["put", 3, 7], ["get", 1], ["get", 2],
               ["put", 4, 8], ["get", 3], ["get", 1], ["put", 5, 9], ["get", 2],
               ["get", 4]]) == [5, 6, -1, 5, -1, 8]
assert run(2, [["get", 9]]) == [-1]

random.seed(16)
for _ in range(200):
    cap = random.randint(1, 3)
    cache, ref = LRUCache(cap), OrderedDict()
    for _ in range(30):
        k = random.randint(1, 5)
        if random.random() < 0.5:
            v = random.randint(0, 99)
            cache.put(k, v)
            ref[k] = v
            ref.move_to_end(k)
            if len(ref) > cap:
                ref.popitem(last=False)
        else:
            want = ref.get(k, -1)
            if k in ref:
                ref.move_to_end(k)
            assert cache.get(k) == want
