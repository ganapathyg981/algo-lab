class MyCircularQueue:  #@1
    def __init__(self, k: int):  #@3
        self.q = [0] * k  #@2,3
        self.front = 0  #@2
        self.rear = -1  #@2
        self.size = 0  #@2

    def enQueue(self, value: int) -> bool:  #@4
        if self.isFull():  #@5
            return False  #@5
        self.rear = (self.rear + 1) % len(self.q)  #@6
        self.q[self.rear] = value  #@7
        self.size += 1  #@8
        return True  #@9

    def deQueue(self) -> bool:  #@11
        if self.isEmpty():  #@12
            return False  #@12
        self.front = (self.front + 1) % len(self.q)  #@13
        self.size -= 1  #@14
        return True  #@15

    def Front(self) -> int:  #@18
        return -1 if self.isEmpty() else self.q[self.front]  #@18

    def Rear(self) -> int:  #@19
        return -1 if self.isEmpty() else self.q[self.rear]  #@19

    def isEmpty(self) -> bool:  #@20
        return self.size == 0  #@20

    def isFull(self) -> bool:  #@21
        return self.size == len(self.q)  #@21

# ---- tests (not shown in the app) ----
def _run(k, ops):
    queue = MyCircularQueue(k)
    return [getattr(queue, op[0])(*op[1:]) for op in ops]


assert _run(3, [["enQueue", 1], ["enQueue", 2], ["enQueue", 3], ["enQueue", 4], ["Rear"],
                ["isFull"], ["deQueue"], ["enQueue", 4], ["Rear"], ["Front"]]) == [
    True, True, True, False, 3, True, True, True, 4, 2]
assert _run(2, [["deQueue"], ["Front"], ["isEmpty"], ["enQueue", 7], ["Front"], ["Rear"],
                ["deQueue"], ["Rear"]]) == [False, -1, True, True, 7, 7, True, -1]
assert _run(1, [["enQueue", 5], ["enQueue", 6], ["deQueue"], ["enQueue", 6], ["Front"],
                ["isFull"]]) == [True, False, True, True, 6, True]
assert _run(4, [["enQueue", 1], ["enQueue", 2], ["enQueue", 3], ["enQueue", 4], ["deQueue"],
                ["deQueue"], ["enQueue", 5], ["enQueue", 6], ["Front"], ["Rear"], ["deQueue"],
                ["deQueue"], ["deQueue"], ["Front"], ["enQueue", 7], ["Rear"]]) == [
    True, True, True, True, True, True, True, True, 3, 6, True, True, True, 6, True, 7]
assert _run(2, [["isEmpty"], ["isFull"], ["Rear"]]) == [True, False, -1]

import random
from collections import deque

random.seed(26)
for _ in range(200):
    cap = random.randint(1, 4)
    mine, ref = MyCircularQueue(cap), deque()
    for _ in range(30):
        op = random.choice(["enQueue", "deQueue", "Front", "Rear", "isEmpty", "isFull"])
        if op == "enQueue":
            v = random.randint(0, 99)
            want = len(ref) < cap
            if want:
                ref.append(v)
            assert mine.enQueue(v) == want
        elif op == "deQueue":
            want = len(ref) > 0
            if want:
                ref.popleft()
            assert mine.deQueue() == want
        elif op == "Front":
            assert mine.Front() == (ref[0] if ref else -1)
        elif op == "Rear":
            assert mine.Rear() == (ref[-1] if ref else -1)
        elif op == "isEmpty":
            assert mine.isEmpty() == (len(ref) == 0)
        else:
            assert mine.isFull() == (len(ref) == cap)
