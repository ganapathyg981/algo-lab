class MyQueue:  #@1
    def __init__(self):
        self.in_stack = []  #@2
        self.out_stack = []  #@3

    def push(self, x: int) -> None:  #@4
        self.in_stack.append(x)  #@5

    def pop(self) -> int:  #@7
        self.peek()  #@8
        return self.out_stack.pop()  #@9

    def peek(self) -> int:  #@11
        if not self.out_stack:  #@12
            while self.in_stack:  #@13
                self.out_stack.append(self.in_stack.pop())  #@14
        return self.out_stack[-1]  #@17

    def empty(self) -> bool:  #@19
        return not self.in_stack and not self.out_stack  #@20

# ---- tests (not shown in the app) ----
def _run(ops):
    q = MyQueue()
    return [getattr(q, op[0])(*op[1:]) for op in ops]


assert _run([["push", 1], ["push", 2], ["push", 3], ["pop"], ["push", 4], ["peek"], ["pop"],
             ["pop"], ["pop"], ["empty"]]) == [None, None, None, 1, None, 2, 2, 3, 4, True]
assert _run([["push", 1], ["push", 2], ["peek"], ["pop"], ["empty"]]) == [None, None, 1, 1, False]
assert _run([["push", 4], ["push", 9], ["push", 2], ["push", 6], ["pop"], ["pop"], ["push", 5],
             ["pop"], ["pop"], ["peek"], ["pop"]]) == [
    None, None, None, None, 4, 9, None, 2, 6, 5, 5]
assert _run([["empty"], ["push", 7], ["peek"], ["pop"], ["empty"]]) == [True, None, 7, 7, True]

import random
from collections import deque

_q, _ref = MyQueue(), deque()
for _ in range(2000):
    if _ref and random.random() < 0.45:
        assert _q.peek() == _ref[0]
        assert _q.pop() == _ref.popleft()
    else:
        _x = random.randint(0, 99)
        _q.push(_x)
        _ref.append(_x)
    assert _q.empty() == (not _ref)
