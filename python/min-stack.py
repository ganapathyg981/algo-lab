class MinStack:  #@1
    def __init__(self):
        self.stack = []  #@2
        self.mins = []  #@3

    def push(self, val: int) -> None:  #@4
        self.stack.append(val)  #@5
        if not self.mins or val < self.mins[-1]:  #@6
            self.mins.append(val)  #@7
        else:  #@8
            self.mins.append(self.mins[-1])  #@9

    def pop(self) -> None:  #@12
        self.stack.pop()  #@13
        self.mins.pop()  #@14

    def top(self) -> int:  #@16
        return self.stack[-1]  #@17

    def get_min(self) -> int:  #@19
        return self.mins[-1]  #@20

# ---- tests (not shown in the app) ----
def _run(ops):
    s = MinStack()
    names = {"getMin": "get_min"}
    return [getattr(s, names.get(op[0], op[0]))(*op[1:]) for op in ops]


assert _run([["push", 5], ["push", 8], ["push", 2], ["push", 6], ["getMin"], ["pop"], ["pop"],
             ["getMin"], ["top"]]) == [None, None, None, None, 2, None, None, 5, 8]
assert _run([["push", -2], ["push", 0], ["push", -3], ["getMin"], ["pop"], ["top"],
             ["getMin"]]) == [None, None, None, -3, None, 0, -2]
assert _run([["push", 3], ["push", 1], ["push", 1], ["pop"], ["getMin"], ["pop"],
             ["getMin"]]) == [None, None, None, None, 1, None, 3]
assert _run([["push", 4], ["getMin"], ["pop"], ["push", 9], ["getMin"]]) == [None, 4, None, None, 9]

import random

_s, _ref = MinStack(), []
for _ in range(2000):
    if _ref and random.random() < 0.45:
        _s.pop()
        _ref.pop()
    else:
        _x = random.randint(-50, 50)
        _s.push(_x)
        _ref.append(_x)
    if _ref:
        assert _s.top() == _ref[-1] and _s.get_min() == min(_ref)
