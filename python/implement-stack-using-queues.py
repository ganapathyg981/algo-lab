from collections import deque


class MyStack:  #@1
    def __init__(self):
        self.q = deque()  #@2

    def push(self, x: int) -> None:  #@3
        self.q.append(x)  #@4
        for i in range(len(self.q) - 1):  #@5
            self.q.append(self.q.popleft())  #@6

    def pop(self) -> int:  #@9
        return self.q.popleft()  #@10

    def top(self) -> int:  #@12
        return self.q[0]  #@13

    def empty(self) -> bool:  #@15
        return not self.q  #@16

# ---- tests (not shown in the app) ----
def _run(ops):
    s = MyStack()
    return [getattr(s, op[0])(*op[1:]) for op in ops]


assert _run([["push", 1], ["push", 2], ["push", 3], ["top"], ["pop"], ["pop"],
             ["empty"]]) == [None, None, None, 3, 3, 2, False]
assert _run([["push", 1], ["push", 2], ["top"], ["pop"], ["empty"]]) == [None, None, 2, 2, False]
assert _run([["push", 5], ["push", 8], ["pop"], ["push", 6], ["push", 9], ["pop"], ["pop"],
             ["top"]]) == [None, None, 8, None, None, 9, 6, 5]
assert _run([["empty"], ["push", 7], ["pop"], ["empty"]]) == [True, None, 7, True]

import random

_s, _ref = MyStack(), []
for _ in range(2000):
    if _ref and random.random() < 0.45:
        assert _s.top() == _ref[-1]
        assert _s.pop() == _ref.pop()
    else:
        _x = random.randint(0, 99)
        _s.push(_x)
        _ref.append(_x)
    assert _s.empty() == (not _ref)
