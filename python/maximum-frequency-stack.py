class FreqStack:  #@1
    def __init__(self):
        self.freq = {}  #@2
        self.group = {}  #@3
        self.max_freq = 0  #@4

    def push(self, val: int) -> None:  #@6
        f = self.freq.get(val, 0) + 1  #@7
        self.freq[val] = f  #@8
        self.max_freq = max(self.max_freq, f)  #@9
        if f not in self.group:  #@10
            self.group[f] = []  #@10
        self.group[f].append(val)  #@11

    def pop(self) -> int:  #@14
        val = self.group[self.max_freq].pop()  #@15
        self.freq[val] = self.freq[val] - 1  #@16
        if not self.group[self.max_freq]:  #@17
            self.max_freq -= 1  #@17
        return val  #@18

# ---- tests (not shown in the app) ----
def _run(ops):
    s = FreqStack()
    out = []
    for op in ops:
        if op[0] == "push":
            s.push(op[1])
        else:
            out.append(s.pop())
    return out


assert _run([["push", 5], ["push", 7], ["push", 5], ["push", 7], ["push", 4], ["push", 5],
             ["pop"], ["pop"], ["pop"], ["pop"]]) == [5, 7, 5, 4]
assert _run([["push", 1], ["push", 1], ["push", 2], ["pop"], ["push", 2], ["pop"], ["pop"],
             ["pop"]]) == [1, 2, 2, 1]
assert _run([["push", 1], ["push", 2], ["push", 3], ["pop"], ["pop"], ["pop"]]) == [3, 2, 1]
assert _run([["push", 9], ["pop"]]) == [9]

import random
from collections import Counter

_s, _ref = FreqStack(), []
for _ in range(1500):
    if _ref and random.random() < 0.45:
        _cnt = Counter(_ref)
        _top = max(_cnt.values())
        _i = max(i for i, v in enumerate(_ref) if _cnt[v] == _top)
        assert _s.pop() == _ref.pop(_i)
    else:
        _x = random.randint(0, 5)
        _s.push(_x)
        _ref.append(_x)
